const router = require('express').Router();
const { requireTrader } = require('../middleware/auth');
const Trader = require('../models/Trader');
const Loan = require('../models/Loan');

router.use(requireTrader);

// GET trader profile + active loan
router.get('/me', async (req, res) => {
  try {
    const trader = req.trader;
    const activeLoan = await Loan.findOne({ trader: trader._id, status: 'active' });
    const loanHistory = await Loan.find({ trader: trader._id }).sort({ createdAt: -1 });

    res.json({
      trader: trader.toPublic(),
      activeLoan: activeLoan || null,
      loanHistory,
      totalCycles: loanHistory.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET active loan details with payment history
router.get('/loan', async (req, res) => {
  try {
    const loan = await Loan.findOne({ trader: req.trader._id, status: 'active' });
    if (!loan) return res.json({ loan: null, message: 'No active loan' });
    res.json({ loan });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET full loan history
router.get('/loans', async (req, res) => {
  try {
    const loans = await Loan.find({ trader: req.trader._id }).sort({ createdAt: -1 });
    res.json(loans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PATCH update profile (non-sensitive fields)
router.patch('/profile', async (req, res) => {
  try {
    const { address, market, tradeType } = req.body;
    const trader = await Trader.findByIdAndUpdate(
      req.trader._id,
      { address, market, tradeType },
      { new: true }
    );
    res.json(trader.toPublic());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
