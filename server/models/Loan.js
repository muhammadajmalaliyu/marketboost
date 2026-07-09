const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema({
  date:        { type: Date, default: Date.now },
  amount:      { type: Number, required: true },
  recordedBy:  { type: String, default: 'admin' }, // 'admin' | trader id
  note:        { type: String }
}, { _id: true });

const loanSchema = new mongoose.Schema({
  trader:      { type: mongoose.Schema.Types.ObjectId, ref: 'Trader', required: true },

  // Terms
  principal:   { type: Number, required: true },   // e.g. 20000
  totalRepay:  { type: Number, required: true },   // e.g. 25000
  dailyAmount: { type: Number, required: true },   // e.g. 1000
  startDate:   { type: Date, required: true },
  expectedEndDate: { type: Date },

  // Progress
  totalPaid:   { type: Number, default: 0 },
  payments:    [paymentSchema],

  // Status
  status:      {
    type: String,
    enum: ['active', 'completed', 'defaulted', 'pending_approval'],
    default: 'pending_approval'
  },
  cycle:       { type: Number, default: 1 }, // loan cycle number

  // Admin notes
  adminNote:   { type: String },

  createdAt:   { type: Date, default: Date.now },
  updatedAt:   { type: Date, default: Date.now }
});

// Auto-calculate expected end date and remaining
loanSchema.virtual('remaining').get(function() {
  return Math.max(0, this.totalRepay - this.totalPaid);
});

loanSchema.virtual('progressPercent').get(function() {
  return Math.min(100, Math.round((this.totalPaid / this.totalRepay) * 100));
});

loanSchema.virtual('daysLeft').get(function() {
  const rem = this.remaining;
  return rem > 0 ? Math.ceil(rem / this.dailyAmount) : 0;
});

loanSchema.pre('save', function(next) {
  if (this.isModified('startDate') || this.isModified('totalRepay') || this.isModified('dailyAmount')) {
    const days = Math.ceil(this.totalRepay / this.dailyAmount);
    const end = new Date(this.startDate);
    end.setDate(end.getDate() + days);
    this.expectedEndDate = end;
  }
  // Auto-complete
  if (this.totalPaid >= this.totalRepay && this.status === 'active') {
    this.status = 'completed';
  }
  this.updatedAt = Date.now();
  next();
});

loanSchema.set('toJSON', { virtuals: true });
loanSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Loan', loanSchema);
