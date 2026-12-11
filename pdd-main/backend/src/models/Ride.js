import mongoose from 'mongoose';

const rideSchema = new mongoose.Schema({
  passenger: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  driver: { type: mongoose.Schema.Types.ObjectId, ref: 'Driver' },
  pickup: {
    address: String,
    lat: Number,
    lng: Number
  },
  dropoff: {
    address: String,
    lat: Number,
    lng: Number
  },
  intermediateStops: [
    {
      address: String,
      lat: Number,
      lng: Number
    }
  ],
  encodedPolyline: { type: String, default: '' },
  routeCoordinates: [
    {
      lat: Number,
      lng: Number
    }
  ],
  segments: [
    {
      startAddress: String,
      endAddress: String,
      distance: Number,
      duration: Number,
      encodedPolyline: String
    }
  ],
  type: { type: String, enum: ['on-demand', 'carpool'], default: 'on-demand' },
  departureTime: { type: Date },
  availableSeats: { type: Number, default: 4 },
  totalSeats: { type: Number, default: 4 },
  pricePerSeat: { type: Number },
  status: { 
    type: String, 
    enum: ['requested', 'accepted', 'arrived', 'in-progress', 'completed', 'cancelled'],
    default: 'requested'
  },
  fare: { type: Number, required: true },
  distance: { type: Number },
  duration: { type: Number },
  otpPin: { type: String, default: '' },
  otpVerified: { type: Boolean, default: false },
  paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid' },
  routeMatchPercentage: { type: Number, default: 0 },
  carbonSaved: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

export const Ride = mongoose.model('Ride', rideSchema);
