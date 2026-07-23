const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const traderSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  phone: { type: String, required: true, unique: true, trim: true },
  address: { type: String, trim: true },
  market: { type: String, trim: true },
  tradeType: { type: String, trim: true },
  ninBvn: { type: String, trim: true },
  idType: { type: String, enum: ["NIN", "BVN"], default: "NIN" },
  pin: { type: String },
  isVerified: { type: Boolean, default: true },
  status: {
    type: String,
    enum: ["pending", "active", "suspended"],
    default: "pending",
  },
  registeredBy: { type: String, default: "self" },
  profilePhoto: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

traderSchema.pre("save", async function (next) {
  if (!this.isModified("pin") || !this.pin) return next();
  this.pin = await bcrypt.hash(this.pin, 10);
  this.updatedAt = Date.now();
  next();
});

traderSchema.methods.comparePin = async function (candidatePin) {
  return bcrypt.compare(candidatePin, this.pin);
};

traderSchema.methods.toPublic = function () {
  const obj = this.toObject();
  delete obj.pin;
  delete obj.ninBvn;
  return obj;
};

module.exports = mongoose.model("Trader", traderSchema);
