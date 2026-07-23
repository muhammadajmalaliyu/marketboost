const router = require("express").Router();
const { requireAdmin } = require("../middleware/auth");
const Trader = require("../models/Trader");
const Loan = require("../models/Loan");

router.use(requireAdmin);

// DASHBOARD
router.get("/dashboard", async (req, res) => {
  try {
    const [traders, loans] = await Promise.all([
      Trader.find(),
      Loan.find().populate("trader", "fullName phone market"),
    ]);
    const activeLoans = loans.filter((l) => l.status === "active");
    const today = new Date().toISOString().split("T")[0];
    const todayCollected = loans.reduce((sum, loan) => {
      return (
        sum +
        loan.payments
          .filter((p) => p.date.toISOString().split("T")[0] === today)
          .reduce((s, p) => s + p.amount, 0)
      );
    }, 0);
    res.json({
      stats: {
        totalTraders: traders.length,
        activeTraders: traders.filter((t) => t.status === "active").length,
        pendingTraders: traders.filter((t) => t.status === "pending").length,
        activeLoans: activeLoans.length,
        completedLoans: loans.filter((l) => l.status === "completed").length,
        totalLoaned: activeLoans.reduce((s, l) => s + l.principal, 0),
        totalCollected: loans.reduce((s, l) => s + l.totalPaid, 0),
        totalProfit: loans.reduce(
          (s, l) => s + Math.max(0, l.totalPaid - l.principal),
          0,
        ),
        outstanding: activeLoans.reduce(
          (s, l) => s + (l.totalRepay - l.totalPaid),
          0,
        ),
        todayCollected,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// TRADERS
router.get("/traders", async (req, res) => {
  try {
    const { status, search } = req.query;
    let query = {};
    if (status) query.status = status;
    if (search)
      query.$or = [
        { fullName: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
        { market: { $regex: search, $options: "i" } },
      ];
    const traders = await Trader.find(query).sort({ createdAt: -1 });
    res.json(traders.map((t) => t.toPublic()));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/traders/:id", async (req, res) => {
  try {
    const trader = await Trader.findById(req.params.id);
    if (!trader) return res.status(404).json({ error: "Trader not found" });
    const loans = await Loan.find({ trader: req.params.id }).sort({
      createdAt: -1,
    });
    // Admin can see ninBvn
    const traderObj = trader.toObject();
    delete traderObj.pin;
    res.json({ trader: traderObj, loans });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.patch("/traders/:id/status", async (req, res) => {
  try {
    const { status } = req.body;
    if (!["pending", "active", "suspended"].includes(status))
      return res.status(400).json({ error: "Invalid status" });
    const trader = await Trader.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true },
    );
    if (!trader) return res.status(404).json({ error: "Trader not found" });
    res.json(trader.toPublic());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/traders", async (req, res) => {
  try {
    const { fullName, phone, address, market, tradeType } = req.body;
    if (!fullName || !phone)
      return res.status(400).json({ error: "Name and phone required" });
    const exists = await Trader.findOne({ phone });
    if (exists)
      return res.status(400).json({ error: "Phone already registered" });
    const defaultPin = phone.slice(-4);
    const trader = await Trader.create({
      fullName,
      phone,
      address,
      market,
      tradeType,
      pin: defaultPin,
      isVerified: true,
      status: "active",
      registeredBy: "admin",
    });
    res.status(201).json(trader.toPublic());
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete("/traders/:id", async (req, res) => {
  try {
    const loans = await Loan.find({ trader: req.params.id });
    if (loans.length > 0)
      return res
        .status(400)
        .json({ error: "Cannot delete trader with loan history" });
    await Trader.findByIdAndDelete(req.params.id);
    res.json({ message: "Trader deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// LOANS
router.get("/loans", async (req, res) => {
  try {
    const { status } = req.query;
    let query = {};
    if (status) query.status = status;
    const loans = await Loan.find(query)
      .populate("trader", "fullName phone market tradeType")
      .sort({ createdAt: -1 });
    res.json(loans);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/loans", async (req, res) => {
  try {
    const { traderId, principal, dailyAmount, startDate, adminNote } = req.body;
    if (!traderId || !principal || !dailyAmount || !startDate)
      return res
        .status(400)
        .json({
          error: "traderId, principal, dailyAmount, startDate required",
        });
    const trader = await Trader.findById(traderId);
    if (!trader) return res.status(404).json({ error: "Trader not found" });
    if (trader.status !== "active")
      return res
        .status(400)
        .json({ error: "Trader account must be active to receive a loan" });
    const existingActive = await Loan.findOne({
      trader: traderId,
      status: "active",
    });
    if (existingActive)
      return res
        .status(400)
        .json({ error: "Trader already has an active loan" });
    const totalRepay = Math.round(principal * 1.25);
    const cycleCount = await Loan.countDocuments({ trader: traderId });
    const loan = await Loan.create({
      trader: traderId,
      principal,
      totalRepay,
      dailyAmount,
      startDate: new Date(startDate),
      status: "active",
      cycle: cycleCount + 1,
      adminNote,
    });
    await loan.populate("trader", "fullName phone market");
    res.status(201).json(loan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/loans/:id/payment", async (req, res) => {
  try {
    const { amount, note, date } = req.body;
    if (!amount || amount <= 0)
      return res.status(400).json({ error: "Valid amount required" });
    const loan = await Loan.findById(req.params.id).populate(
      "trader",
      "fullName phone",
    );
    if (!loan) return res.status(404).json({ error: "Loan not found" });
    if (loan.status !== "active")
      return res.status(400).json({ error: "Loan is not active" });
    const paymentDate = date ? new Date(date) : new Date();
    loan.payments.push({
      amount,
      note,
      date: paymentDate,
      recordedBy: "admin",
    });
    loan.totalPaid += amount;
    if (loan.totalPaid >= loan.totalRepay) loan.status = "completed";
    await loan.save();
    res.json(loan);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/loans/bulk-payment", async (req, res) => {
  try {
    const { date } = req.body;
    const paymentDate = date ? new Date(date) : new Date();
    const activeLoans = await Loan.find({ status: "active" });
    let count = 0;
    for (const loan of activeLoans) {
      const dateStr = paymentDate.toISOString().split("T")[0];
      const alreadyPaid = loan.payments.some(
        (p) => p.date.toISOString().split("T")[0] === dateStr,
      );
      if (!alreadyPaid) {
        loan.payments.push({
          amount: loan.dailyAmount,
          date: paymentDate,
          recordedBy: "admin",
        });
        loan.totalPaid += loan.dailyAmount;
        if (loan.totalPaid >= loan.totalRepay) loan.status = "completed";
        await loan.save();
        count++;
      }
    }
    res.json({ message: `${count} payments recorded`, count });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get("/collection/today", async (req, res) => {
  try {
    const today = new Date().toISOString().split("T")[0];
    const activeLoans = await Loan.find({ status: "active" }).populate(
      "trader",
      "fullName phone address market tradeType",
    );
    const sheet = activeLoans.map((loan) => {
      const paidToday = loan.payments
        .filter((p) => p.date.toISOString().split("T")[0] === today)
        .reduce((s, p) => s + p.amount, 0);
      return {
        loanId: loan._id,
        trader: loan.trader,
        dailyAmount: loan.dailyAmount,
        paidToday,
        collected: paidToday >= loan.dailyAmount,
        totalPaid: loan.totalPaid,
        totalRepay: loan.totalRepay,
        remaining: loan.totalRepay - loan.totalPaid,
        progressPercent: loan.progressPercent,
      };
    });
    res.json({
      date: today,
      sheet,
      totalTarget: sheet.reduce((s, r) => s + r.dailyAmount, 0),
      totalCollected: sheet.reduce((s, r) => s + r.paidToday, 0),
      count: sheet.length,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
