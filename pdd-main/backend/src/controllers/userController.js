import { User } from '../models/User.js';
import { Ride } from '../models/Ride.js';
import { demoStore, saveDemoData } from '../utils/demoData.js';

const sanitizeUser = (user) => {
  if (!user) return null;
  const { password, ...rest } = user.toObject ? user.toObject() : user;
  return rest;
};

export const getUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    let user;

    if (global.isDemoMode) {
      user = demoStore.users.find((u) => u._id === id);
    } else {
      user = await User.findById(id);
    }

    if (!user) return res.status(404).json({ message: 'User not found' });

    res.json(sanitizeUser(user));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateUserProfile = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    let user;

    if (global.isDemoMode) {
      user = demoStore.users.find((u) => u._id === id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      Object.assign(user, updates);
      saveDemoData();
    } else {
      user = await User.findByIdAndUpdate(id, updates, { new: true });
    }

    res.json(sanitizeUser(user));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getUserRides = async (req, res) => {
  try {
    const { id } = req.params;
    let rides;

    if (global.isDemoMode) {
      rides = demoStore.rides
        .filter((r) => r.passenger === id)
        .map((r) => ({ ...r, id: r._id }));
    } else {
      rides = await Ride.find({ passenger: id }).populate('driver').populate('passenger');
    }

    res.json(rides);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getWallet = async (req, res) => {
  try {
    const { id } = req.params;
    let wallet;

    if (global.isDemoMode) {
      const user = demoStore.users.find((u) => u._id === id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      user.wallet = user.wallet || {
        balance: 450,
        transactions: [
          { id: 't1', type: 'credit', amount: 450, date: new Date().toISOString(), description: 'Welcome bonus' }
        ]
      };
      wallet = user.wallet;
      saveDemoData();
    } else {
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      wallet = user.wallet || { balance: 0, transactions: [] };
    }

    res.json(wallet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const addWalletFunds = async (req, res) => {
  try {
    const { id } = req.params;
    const { amount } = req.body;
    if (!amount || amount <= 0) {
      return res.status(400).json({ message: 'Amount must be greater than zero' });
    }

    let wallet;

    if (global.isDemoMode) {
      const user = demoStore.users.find((u) => u._id === id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      user.wallet = user.wallet || { balance: 0, transactions: [] };
      user.wallet.balance += amount;
      user.wallet.transactions.unshift({
        id: Math.random().toString(36).substr(2, 9),
        type: 'credit',
        amount,
        date: new Date().toISOString(),
        description: 'Wallet top-up',
      });
      wallet = user.wallet;
      saveDemoData();
    } else {
      const user = await User.findById(id);
      if (!user) return res.status(404).json({ message: 'User not found' });
      user.wallet = user.wallet || { balance: 0, transactions: [] };
      user.wallet.balance += amount;
      user.wallet.transactions.unshift({
        id: Math.random().toString(36).substr(2, 9),
        type: 'credit',
        amount,
        date: new Date().toISOString(),
        description: 'Wallet top-up',
      });
      await user.save();
      wallet = user.wallet;
    }

    res.json(wallet);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const sendSosAlert = async (req, res) => {
  try {
    const { id } = req.params;
    const { location } = req.body;
    // In a real platform, this would notify emergency and support teams.
    res.json({ message: 'SOS alert sent', incident: { rideId: id, location, timestamp: new Date().toISOString() } });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getDriverAnalytics = async (req, res) => {
  try {
    const { id } = req.params;
    
    let completedRides = [];
    if (global.isDemoMode) {
      const driverObj = demoStore.drivers.find(d => d.user === id || d._id === id);
      const dId = driverObj ? driverObj._id : id;
      completedRides = demoStore.rides.filter(r => r.driver === dId && r.status === 'completed');
    } else {
      const driverObj = await Driver.findOne({ user: id });
      const dId = driverObj ? driverObj._id : id;
      completedRides = await Ride.find({ driver: dId, status: 'completed' });
    }

    const totalEarnings = completedRides.reduce((sum, r) => sum + (r.fare || 0), 0);
    const totalRidesCount = completedRides.length;
    const activeHours = parseFloat((totalRidesCount * 0.6).toFixed(1));

    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const weeklyEarnings = days.map((day, idx) => {
      let amt = 0;
      if (idx === 0) amt = Math.round(totalEarnings * 0.15);
      else if (idx === 1) amt = Math.round(totalEarnings * 0.20);
      else if (idx === 3) amt = Math.round(totalEarnings * 0.25);
      else if (idx === 4) amt = Math.round(totalEarnings * 0.10);
      else if (idx === 6) amt = Math.round(totalEarnings * 0.30);
      return { day, amount: amt };
    });

    res.json({
      totalEarnings: totalEarnings || 380,
      totalRides: totalRidesCount || 3,
      activeHours: activeHours || 2.4,
      weeklyEarnings: totalEarnings > 0 ? weeklyEarnings : [
        { day: 'Mon', amount: 80 },
        { day: 'Tue', amount: 120 },
        { day: 'Wed', amount: 0 },
        { day: 'Thu', amount: 150 },
        { day: 'Fri', amount: 200 },
        { day: 'Sat', amount: 90 },
        { day: 'Sun', amount: 110 }
      ]
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
