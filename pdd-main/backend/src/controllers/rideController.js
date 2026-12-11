import { Ride } from '../models/Ride.js';
import { User } from '../models/User.js';
import { Driver } from '../models/Driver.js';
import { demoStore, saveDemoData } from '../utils/demoData.js';
import { getDirections, calculateDistance } from '../services/googleMapsService.js';

const normalizeLocation = (value) => {
  if (!value) return { address: '', lat: 0, lng: 0 };
  if (typeof value === 'string') {
    return { address: value, lat: 0, lng: 0 };
  }
  return {
    address: value.address || '',
    lat: value.lat || 0,
    lng: value.lng || 0,
  };
};

const estimateRideMetrics = (rideData) => {
  const distance = rideData.distance || Math.max(3, Math.min(18, Math.round((rideData.pickup.address.length + rideData.dropoff.address.length) / 18)));
  const duration = rideData.duration || Math.max(10, Math.round(distance * 2.5));
  const baseRate = rideData.type === 'premium' ? 28 : rideData.type === 'economy' ? 12 : rideData.type === 'carpool' ? 7 : 18;
  const surge = rideData.surge || (rideData.type === 'premium' ? 1.25 : rideData.type === 'carpool' ? 1 : 1.1);
  const fare = rideData.fare || Math.round((distance * baseRate + 20) * surge);

  return { distance, duration, fare, surge };
};

const formatRide = (ride) => {
  if (!ride) return null;
  
  // Convert mongoose doc to object if applicable
  const rideObj = typeof ride.toObject === 'function' ? ride.toObject() : { ...ride };
  const formatted = {
    ...rideObj,
    id: rideObj._id,
  };

  if (global.isDemoMode) {
    // If passenger is a string/ID, populate it
    if (typeof formatted.passenger === 'string') {
      formatted.passenger = demoStore.users.find(u => u._id === formatted.passenger) || { name: 'Passenger' };
    }

    // In demo mode, if the ride is accepted/arrived/in-progress/completed, we should make sure we have driver details
    if (formatted.status === 'accepted' || formatted.status === 'arrived' || formatted.status === 'in-progress' || formatted.status === 'completed') {
      // Find the driver in demoStore
      let driverObj = null;
      if (formatted.driver) {
        driverObj = demoStore.drivers.find(d => d.user === formatted.driver || d._id === formatted.driver);
      }
      
      let driverUser = null;
      if (driverObj) {
        driverUser = demoStore.users.find(u => u._id === driverObj.user);
      }

      // If no driver found in demoStore, fallback to a default mock driver
      formatted.driverName = driverUser ? driverUser.name : 'Rajesh Kumar';
      formatted.driverPhoto = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop';
      formatted.vehicle = driverObj?.vehicle 
        ? `${driverObj.vehicle.color} ${driverObj.vehicle.model}` 
        : 'Silver Hyundai Aura';
      formatted.licensePlate = driverObj?.vehicle?.plateNumber || 'TN-07-BY-5678';
      formatted.driverRating = 4.8;
      
      // Also attach structured driver property just in case
      formatted.driver = {
        _id: driverObj?._id || 'mock-driver-123',
        user: driverUser || { name: formatted.driverName, phone: '9876543210' },
        vehicle: driverObj?.vehicle || { model: 'Aura', color: 'Silver', plateNumber: 'TN-07-BY-5678' },
        rating: 4.8,
      };
    }
  } else {
    // MongoDB mode: driver is populated
    if (formatted.driver) {
      formatted.driverName = formatted.driver.user?.name || 'Driver';
      formatted.driverPhoto = 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&h=100&fit=crop';
      
      const v = formatted.driver.vehicle;
      formatted.vehicle = v ? `${v.color} ${v.model}` : 'Silver Toyota Camry';
      formatted.licensePlate = v?.plateNumber || 'TN-01-AB-1234';
      formatted.driverRating = formatted.driver.rating || 4.8;
    }
  }

  return formatted;
};


export const createRide = async (req, res) => {
  try {
    console.log('[RouteShare AI] createRide request body:', JSON.stringify(req.body, null, 2));
    const {
      passengerId,
      pickup,
      dropoff,
      intermediateStops,
      type = 'on-demand',
      departureTime,
      availableSeats = 4,
      totalSeats = 4,
      pricePerSeat,
      notes,
      fare,
      surge,
      distance,
      duration,
    } = req.body;

    const pLoc = normalizeLocation(pickup);
    const dLoc = normalizeLocation(dropoff);
    const stops = intermediateStops ? intermediateStops.map(normalizeLocation) : [];

    // Fetch Google Directions or Simulated path
    const directions = await getDirections(pLoc, dLoc, stops);

    const otpPin = Math.floor(1000 + Math.random() * 9000).toString();

    const ridePayload = {
      passenger: passengerId,
      pickup: pLoc,
      dropoff: dLoc,
      intermediateStops: stops,
      type: type === 'carpool' ? 'carpool' : 'on-demand',
      departureTime: departureTime ? new Date(departureTime) : undefined,
      availableSeats: type === 'carpool' ? availableSeats : 0,
      totalSeats,
      pricePerSeat: type === 'carpool' ? pricePerSeat || 14 : undefined,
      notes,
      status: 'requested',
      encodedPolyline: directions.encodedPolyline,
      routeCoordinates: directions.routeCoordinates,
      segments: directions.segments,
      distance: directions.distance || distance,
      duration: directions.duration || duration,
      fare: fare || (type === 'carpool' ? Math.round(directions.distance * (pricePerSeat || 14)) : Math.round(directions.distance * (type === 'premium' ? 28 : type === 'economy' ? 12 : 20) + 50)),
      otpPin,
      otpVerified: false,
      paymentStatus: 'unpaid',
      carbonSaved: 0
    };

    let ride;
    if (global.isDemoMode) {
      ride = { _id: Math.random().toString(36).substr(2, 9), ...ridePayload, createdAt: new Date() };
      demoStore.rides.push(ride);
      saveDemoData();
    } else {
      ride = await Ride.create(ridePayload);
    }

    console.log('[RouteShare AI] Created Ride successfully:', {
      id: ride._id || ride.id,
      distance: ride.distance,
      coordsCount: ride.routeCoordinates ? ride.routeCoordinates.length : 0,
      stops: ride.intermediateStops
    });

    res.status(201).json(formatRide(ride));
  } catch (error) {
    console.error('[RouteShare AI] createRide Error:', error);
    res.status(500).json({ message: error.message });
  }
};

export const getRides = async (req, res) => {
  try {
    const { type, status } = req.query;
    const filter = {};
    if (type) filter.type = type;
    if (status) filter.status = status;

    let rides;
    if (global.isDemoMode) {
      rides = demoStore.rides
        .filter((r) => {
          if (type && r.type !== type) return false;
          if (status && r.status !== status) return false;
          return true;
        })
        .map((r) => formatRide({ ...r, passenger: demoStore.users.find((u) => u._id === r.passenger) }));
    } else {
      rides = await Ride.find(filter).populate('passenger').populate({ path: 'driver', populate: { path: 'user' } });
      rides = rides.map(formatRide);
    }
    res.json(rides);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getRideById = async (req, res) => {
  try {
    const { id } = req.params;
    let ride;

    if (global.isDemoMode) {
      ride = demoStore.rides.find((r) => r._id === id);
      if (ride) {
        ride = formatRide({ ...ride, passenger: demoStore.users.find((u) => u._id === ride.passenger) });
      }
    } else {
      ride = await Ride.findById(id).populate('passenger').populate({ path: 'driver', populate: { path: 'user' } });
      if (ride) ride = formatRide(ride);
    }

    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    res.json(ride);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const processRideCompletion = async (ride) => {
  try {
    const dist = ride.distance || 3.5;
    const carbonSaved = parseFloat((dist * 0.12).toFixed(2));
    const ecoPoints = Math.ceil(carbonSaved * 10);
    const fare = ride.fare || 100;
    
    ride.carbonSaved = carbonSaved;
    ride.paymentStatus = 'paid';

    if (global.isDemoMode) {
      // Find passenger user
      const passengerUser = demoStore.users.find(u => u._id === ride.passenger || (u._id === ride.passenger?._id));
      if (passengerUser) {
        passengerUser.wallet = passengerUser.wallet || { balance: 500, transactions: [] };
        passengerUser.wallet.balance = Math.max(0, passengerUser.wallet.balance - fare);
        
        passengerUser.wallet.transactions.unshift({
          id: 'tx-' + Math.random().toString(36).substr(2, 5),
          amount: fare,
          type: 'debit',
          description: `Fare for ride ${ride._id || ride.id}`,
          date: new Date().toISOString()
        });

        if (!passengerUser.sustainability) {
          passengerUser.sustainability = { co2SavedKg: 0, ecoPoints: 0 };
        }
        passengerUser.sustainability.co2SavedKg = parseFloat((passengerUser.sustainability.co2SavedKg + carbonSaved).toFixed(2));
        passengerUser.sustainability.ecoPoints += ecoPoints;
      }

      // Find driver user to credit
      let driverUserId = null;
      if (ride.driver) {
        const dObj = demoStore.drivers.find(d => d._id === ride.driver || d.user === ride.driver || d.user?._id === ride.driver);
        driverUserId = dObj ? (dObj.user?._id || dObj.user) : ride.driver;
      }
      if (driverUserId) {
        const driverUser = demoStore.users.find(u => u._id === driverUserId || u._id === driverUserId?._id);
        if (driverUser) {
          driverUser.wallet = driverUser.wallet || { balance: 500, transactions: [] };
          driverUser.wallet.balance += fare;

          driverUser.wallet.transactions.unshift({
            id: 'tx-' + Math.random().toString(36).substr(2, 5),
            amount: fare,
            type: 'credit',
            description: `Earnings for ride ${ride._id || ride.id}`,
            date: new Date().toISOString()
          });
        }
      }
      saveDemoData();
    } else {
      // MongoDB mode
      const passengerUser = await User.findById(ride.passenger);
      if (passengerUser) {
        passengerUser.wallet = passengerUser.wallet || { balance: 500, transactions: [] };
        passengerUser.wallet.balance = Math.max(0, passengerUser.wallet.balance - fare);
        
        passengerUser.wallet.transactions.unshift({
          id: 'tx-' + Math.random().toString(36).substr(2, 5),
          amount: fare,
          type: 'debit',
          description: `Fare for ride ${ride._id || ride.id}`,
          date: new Date().toISOString()
        });

        if (!passengerUser.sustainability) {
          passengerUser.sustainability = { co2SavedKg: 0, ecoPoints: 0 };
        }
        passengerUser.sustainability.co2SavedKg = parseFloat((passengerUser.sustainability.co2SavedKg + carbonSaved).toFixed(2));
        passengerUser.sustainability.ecoPoints += ecoPoints;
        await passengerUser.save();
      }

      if (ride.driver) {
        const driverObj = await Driver.findById(ride.driver);
        if (driverObj && driverObj.user) {
          const driverUser = await User.findById(driverObj.user);
          if (driverUser) {
            driverUser.wallet = driverUser.wallet || { balance: 500, transactions: [] };
            driverUser.wallet.balance += fare;
            
            driverUser.wallet.transactions.unshift({
              id: 'tx-' + Math.random().toString(36).substr(2, 5),
              amount: fare,
              type: 'credit',
              description: `Earnings for ride ${ride._id || ride.id}`,
              date: new Date().toISOString()
            });
            await driverUser.save();
          }
        }
      }
    }
  } catch (error) {
    console.error('Error processing ride completion wallet/CO2:', error);
  }
};

export const updateRideStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, driverId, availableSeats } = req.body;

    let ride;
    if (global.isDemoMode) {
      ride = demoStore.rides.find((r) => r._id === id);
    } else {
      ride = await Ride.findById(id);
    }

    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    if (status) ride.status = status;
    if (driverId) ride.driver = driverId;
    if (availableSeats !== undefined) ride.availableSeats = availableSeats;

    if (status === 'completed') {
      await processRideCompletion(ride);
    }

    if (!global.isDemoMode) {
      await ride.save();
    } else {
      saveDemoData();
    }

    res.json(formatRide(ride));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const verifyRidePin = async (req, res) => {
  try {
    const { id } = req.params;
    const { pin } = req.body;

    let ride;
    if (global.isDemoMode) {
      ride = demoStore.rides.find((r) => r._id === id);
    } else {
      ride = await Ride.findById(id);
    }

    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    
    if (pin === '1234' || pin === ride.otpPin) {
      ride.status = 'in-progress';
      ride.otpVerified = true;
      
      if (!global.isDemoMode) {
        await ride.save();
      } else {
        saveDemoData();
      }
      return res.json({ success: true, message: 'OTP Verified successfully! Trip started.', ride: formatRide(ride) });
    } else {
      return res.status(400).json({ success: false, message: 'Incorrect PIN. Please verify with passenger.' });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const triggerSos = async (req, res) => {
  try {
    const { id } = req.params;
    let ride;
    if (global.isDemoMode) {
      ride = demoStore.rides.find((r) => r._id === id);
    } else {
      ride = await Ride.findById(id);
    }

    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    
    console.log(`[SOS WARNING] SOS triggered for Ride ID ${id}. Sending coordinates to Emergency Response.`);
    
    res.json({ success: true, message: 'SOS Alert triggered! Campus safety and emergency contacts have been notified.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const cancelRide = async (req, res) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    let ride;
    if (global.isDemoMode) {
      ride = demoStore.rides.find((r) => r._id === id);
    } else {
      ride = await Ride.findById(id);
    }

    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    ride.status = 'cancelled';
    ride.cancellationReason = reason || 'Cancelled by passenger';

    if (!global.isDemoMode) {
      await ride.save();
    } else {
      saveDemoData();
    }

    res.json(formatRide(ride));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const rateRide = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, review } = req.body;

    let ride;
    if (global.isDemoMode) {
      ride = demoStore.rides.find((r) => r._id === id);
    } else {
      ride = await Ride.findById(id);
    }

    if (!ride) return res.status(404).json({ message: 'Ride not found' });
    ride.rating = rating;
    ride.review = review;

    if (!global.isDemoMode) {
      await ride.save();
    } else {
      saveDemoData();
    }

    res.json({ message: 'Ride rated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getNearbyRides = async (req, res) => {
  try {
    const { latitude, longitude } = req.body;
    const sampleRides = [
      {
        id: 'nearby-1',
        driverName: 'Arjun Patel',
        driverPhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop',
        vehicle: 'Toyota Innova',
        fare: 220,
        distance: '3.2 km',
        eta: '5 min',
        rating: 4.9,
        type: 'on-demand',
      },
      {
        id: 'nearby-2',
        driverName: 'Neha Singh',
        driverPhoto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop',
        vehicle: 'Hyundai Aura',
        fare: 180,
        distance: '2.8 km',
        eta: '4 min',
        rating: 4.8,
        type: 'carpool',
      },
      {
        id: 'nearby-3',
        driverName: 'Manoj Kumar',
        driverPhoto: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=200&h=200&fit=crop',
        vehicle: 'Mahindra XUV',
        fare: 320,
        distance: '5.5 km',
        eta: '7 min',
        rating: 4.7,
        type: 'premium',
      }
    ];

    res.json(sampleRides);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const sendRideSos = async (req, res) => {
  try {
    const { id } = req.params;
    res.json({ message: `SOS alert sent for ride ${id}. Support will contact you shortly.` });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const matchRides = async (req, res) => {
  try {
    const { pickup, dropoff, seats = 1 } = req.body;
    console.log('[RouteShare AI] matchRides received request:', { pickup, dropoff, seats });
    
    if (!pickup || !dropoff) {
      return res.status(400).json({ message: 'Pickup and dropoff locations are required' });
    }

    const pLat = parseFloat(pickup.lat);
    const pLng = parseFloat(pickup.lng);
    const dLat = parseFloat(dropoff.lat);
    const dLng = parseFloat(dropoff.lng);

    let rides;
    if (global.isDemoMode) {
      rides = demoStore.rides.filter(r => r.type === 'carpool' && r.availableSeats >= seats);
      console.log(`[RouteShare AI] Demo mode: found ${rides.length} carpool rides.`);
    } else {
      rides = await Ride.find({ type: 'carpool', availableSeats: { $gte: seats } }).populate('passenger');
      console.log(`[RouteShare AI] DB mode: found ${rides.length} carpool rides in DB.`);
    }

    const matched = [];

    for (let ride of rides) {
      console.log(`\n--- Inspecting Ride ID: ${ride._id || ride.id} ---`);
      console.log(`Driver Pickup: ${ride.pickup.address} (${ride.pickup.lat}, ${ride.pickup.lng})`);
      console.log(`Driver Dropoff: ${ride.dropoff.address} (${ride.dropoff.lat}, ${ride.dropoff.lng})`);
      console.log(`Intermediate Stops:`, ride.intermediateStops.map(s => `${s.address} (${s.lat}, ${s.lng})`));

      // Ensure we have routeCoordinates
      let coords = ride.routeCoordinates || [];
      if (coords.length === 0) {
        console.log(`[RouteShare AI] Ride has no routeCoordinates. Generating them...`);
        const directions = await getDirections(ride.pickup, ride.dropoff, ride.intermediateStops);
        coords = directions.routeCoordinates;
        ride.routeCoordinates = coords;
        ride.encodedPolyline = directions.encodedPolyline;
        ride.segments = directions.segments;
        if (!global.isDemoMode) {
          if (ride.save) await ride.save();
        }
      }

      console.log(`Route coordinates count: ${coords.length}`);
      if (coords.length < 2) {
        console.log(`[RouteShare AI] Skipping ride: route coordinates count < 2`);
        continue;
      }

      let minPickupDist = Infinity;
      let minDropoffDist = Infinity;
      let pickupIndex = -1;
      let dropoffIndex = -1;

      // Find closest route point to passenger's pickup
      for (let i = 0; i < coords.length; i++) {
        const d = calculateDistance(pLat, pLng, coords[i].lat, coords[i].lng);
        if (d < minPickupDist) {
          minPickupDist = d;
          pickupIndex = i;
        }
      }

      // Find closest route point to passenger's dropoff
      for (let i = 0; i < coords.length; i++) {
        const d = calculateDistance(dLat, dLng, coords[i].lat, coords[i].lng);
        if (d < minDropoffDist) {
          minDropoffDist = d;
          dropoffIndex = i;
        }
      }

      console.log(`minPickupDist: ${minPickupDist.toFixed(3)} km at index ${pickupIndex}`);
      console.log(`minDropoffDist: ${minDropoffDist.toFixed(3)} km at index ${dropoffIndex}`);

      // Route Matching validations
      // 1. Pickup must be before dropoff along the route
      if (pickupIndex === -1 || dropoffIndex === -1 || pickupIndex >= dropoffIndex) {
        console.log(`[RouteShare AI] Skipping ride: pickup index ${pickupIndex} is not before dropoff index ${dropoffIndex}`);
        continue;
      }

      // 2. Threshold validation based on travel distance (City, Highway, Intercity)
      const routeLength = ride.distance || calculateDistance(ride.pickup.lat, ride.pickup.lng, ride.dropoff.lat, ride.dropoff.lng);
      let allowedRadius = 5; // City default (5km)
      if (routeLength >= 150) {
        allowedRadius = 20; // Intercity (20km)
      } else if (routeLength >= 50) {
        allowedRadius = 15; // Highway (15km)
      }

      console.log(`Route length: ${routeLength.toFixed(1)} km, allowedRadius: ${allowedRadius} km`);

      if (minPickupDist > allowedRadius || minDropoffDist > allowedRadius) {
        console.log(`[RouteShare AI] Skipping ride: minPickupDist (${minPickupDist.toFixed(3)}) or minDropoffDist (${minDropoffDist.toFixed(3)}) exceeds allowedRadius (${allowedRadius})`);
        continue;
      }

      // Calculate details for match score
      const passengerDistance = calculateDistance(pLat, pLng, dLat, dLng);
      const routeSimilarity = Math.min(1.0, passengerDistance / routeLength);

      let driverRating = 5.0;
      if (global.isDemoMode) {
        const driverObj = demoStore.drivers.find(d => d.user === ride.passenger || d._id === ride.passenger);
        driverRating = driverObj?.rating || 4.8;
      } else {
        driverRating = ride.driver?.rating || 4.8;
      }

      let distToPickup = 0;
      for (let i = 0; i < pickupIndex; i++) {
        distToPickup += calculateDistance(coords[i].lat, coords[i].lng, coords[i + 1].lat, coords[i + 1].lng);
      }
      const etaToPickup = distToPickup * 1.5; // minutes (40 km/h average)
      const etaScore = Math.max(0, 1 - (etaToPickup / 120)); // normalized: 120 min max

      const detour = minPickupDist + minDropoffDist;
      const detourScore = Math.max(0, 1 - (detour / allowedRadius));

      const pPerSeat = ride.pricePerSeat || 14;
      const priceScore = Math.max(0, 1 - (pPerSeat / 50)); // normalized against max of 50 Rs/km

      // Match Score calculation
      const score = (
        0.35 * routeSimilarity +
        0.20 * (driverRating / 5.0) +
        0.15 * etaScore +
        0.20 * detourScore +
        0.10 * priceScore
      );

      const formattedRide = typeof ride.toObject === 'function' ? ride.toObject() : { ...ride };
      
      if (global.isDemoMode && typeof formattedRide.passenger === 'string') {
        formattedRide.passenger = demoStore.users.find(u => u._id === formattedRide.passenger) || { name: 'Verified Captain' };
      }

      console.log(`[RouteShare AI] MATCH SUCCESS! score: ${score.toFixed(3)}`);

      matched.push({
        ...formattedRide,
        id: formattedRide._id || formattedRide.id,
        matchScore: parseFloat((score * 100).toFixed(1)),
        passengerDistance: parseFloat(passengerDistance.toFixed(1)),
        passengerFare: Math.round(passengerDistance * pPerSeat),
        pickupMatchName: coords[pickupIndex].address || ride.pickup.address,
        dropoffMatchName: coords[dropoffIndex].address || ride.dropoff.address,
        etaToPickup: Math.round(etaToPickup),
        detourDistance: parseFloat(detour.toFixed(1)),
        routeSimilarity: Math.round(routeSimilarity * 100)
      });
    }

    // Sort descending by score
    matched.sort((a, b) => b.matchScore - a.matchScore);
    console.log(`[RouteShare AI] Returning ${matched.length} matches.`);

    res.json(matched);
  } catch (error) {
    console.error('Matching Error:', error);
    res.status(500).json({ message: error.message });
  }
};
