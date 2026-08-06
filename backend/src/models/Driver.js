import mongoose from 'mongoose';

const driverSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  vehicle: {
    model: { type: String, required: true },
    color: { type: String, required: true },
    plateNumber: { type: String, required: true }
  },
  isAvailable: { type: Boolean, default: false },
  rating: { type: Number, default: 5 },
  earnings: { type: Number, default: 0 },
  stats: {
    weeklyEarnings: { type: Number, default: 0 },
    monthlyEarnings: { type: Number, default: 0 },
    totalHours: { type: Number, default: 0 },
    totalRides: { type: Number, default: 0 }
  },
  createdAt: { type: Date, default: Date.now }
});

export const Driver = mongoose.model('Driver', driverSchema);
