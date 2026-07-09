const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const traderSchema = new mongoose.Schema({
  // Identity
  fullName:    { type: String, required: true, trim: true },
  phone:       { type: String, required: true, unique: true, trim: true },
  address:     { type: String, trim: true },
  market:      { type: String, trim: true },
  tradeType:   { type: String, trim: true }, // e.g. "Tomatoes, Peppers"

  // Auth
  pin:         { type: String }, // hashed 4-digit PIN for trader login
  otp:         { type: String },
  otpExpires:  { type: Date },
  isVerified:  { type: Boolean, default: false },

  // Status
  status:      { type: String, enum: ['pending', 'active', 'suspended'], default: 'pending' },
  registeredBy:{ type: String, default: 'self' }, // 'self' | 'admin'
  profilePhoto:{ type: String }, // URL if uploaded later

  // Timestamps
  createdAt:   { type: Date, default: Date.now },
  updatedAt:   { type: Date, default: Date.now }
});

// Hash PIN before save
traderSchema.pre('save', async function(next) {
  if (!this.isModified('pin') || !this.pin) return next();
  this.pin = await bcrypt.hash(this.pin, 10);
  this.updatedAt = Date.now();
  next();
});

traderSchema.methods.comparePin = async function(candidatePin) {
  return bcrypt.compare(candidatePin, this.pin);
};

traderSchema.methods.toPublic = function() {
  const obj = this.toObject();
  delete obj.pin;
  delete obj.otp;
  delete obj.otpExpires;
  return obj;
};

module.exports = mongoose.model('Trader', traderSchema);
