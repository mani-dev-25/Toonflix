const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  favorites: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Cartoon' }],
  likedCartoons: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Cartoon' }],
  watchHistory: [{
    cartoon: { type: mongoose.Schema.Types.ObjectId, ref: 'Cartoon' },
    progress: { type: Number, default: 0 },
    timestamp: { type: Date, default: Date.now }
  }],
  coins: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  otp: { type: String },
  otpExpiry: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
