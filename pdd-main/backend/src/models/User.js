import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String },
  role: { type: String, enum: ['passenger', 'driver', 'admin'], default: 'passenger' },
  profileImage: { type: String, default: '' },
  savedLocations: [
    {
      name: String,
      address: String,
      lat: Number,
      lng: Number,
      icon: String
    }
  ],
  stats: {
    totalRides: { type: Number, default: 0 },
    rating: { type: Number, default: 5 }
  },
  college: { type: String, default: '' },
  isAcademicVerified: { type: Boolean, default: false },
  wallet: {
    balance: { type: Number, default: 500 },
    transactions: [
      {
        id: { type: String },
        amount: { type: Number },
        type: { type: String, enum: ['credit', 'debit'] },
        description: { type: String },
        timestamp: { type: Date, default: Date.now }
      }
    ]
  },
  sustainability: {
    co2SavedKg: { type: Number, default: 0 },
    ecoPoints: { type: Number, default: 0 }
  },
  location: {
    lat: { type: Number },
    lng: { type: Number }
  },
  createdAt: { type: Date, default: Date.now }
});

export const User = mongoose.model('User', userSchema);
