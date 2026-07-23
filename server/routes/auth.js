const router = require("express").Router();
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const Trader = require("../models/Trader");

const signToken = (id, role) =>
  jwt.sign({ id, role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

router.post("/admin/setup", async (req, res) => {
  try {
    const { name, email, password, setupKey } = req.body;
    if (setupKey !== process.env.ADMIN_SETUP_KEY)
      return res.status(403).json({ error: "Invalid setup key" });
    const exists = await Admin.findOne({ email });
    if (exists) return res.status(400).json({ error: "Admin already exists" });
    const admin = await Admin.create({
      name,
      email,
      password,
      role: "superadmin",
    });
    const token = signToken(admin._id, "admin");
    res.status(201).json({ token, admin: admin.toPublic() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/admin/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ error: "Email and password required" });
    const admin = await Admin.findOne({ email });
    if (!admin || !(await admin.comparePassword(password)))
      return res.status(401).json({ error: "Invalid email or password" });
    const token = signToken(admin._id, "admin");
    res.json({ token, admin: admin.toPublic() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/trader/register", async (req, res) => {
  try {
    const { fullName, phone, address, market, tradeType, pin, ninBvn, idType } =
      req.body;
    if (!fullName || !phone || !pin)
      return res
        .status(400)
        .json({ error: "Full name, phone, and PIN are required" });
    if (pin.length !== 4 || !/^\d{4}$/.test(pin))
      return res.status(400).json({ error: "PIN must be exactly 4 digits" });
    if (!ninBvn)
      return res
        .status(400)
        .json({ error: "NIN or BVN is required for registration" });
    const exists = await Trader.findOne({ phone });
    if (exists)
      return res.status(400).json({ error: "Phone number already registered" });
    const trader = await Trader.create({
      fullName,
      phone,
      address,
      market,
      tradeType,
      pin,
      ninBvn,
      idType: idType || "NIN",
      isVerified: true,
      status: "pending",
    });
    const token = signToken(trader._id, "trader");
    res
      .status(201)
      .json({
        message:
          "Registration successful! Your application is under review. We will contact you within 24 hours.",
        token,
        trader: trader.toPublic(),
      });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post("/trader/login", async (req, res) => {
  try {
    const { phone, pin } = req.body;
    if (!phone || !pin)
      return res.status(400).json({ error: "Phone and PIN required" });
    const trader = await Trader.findOne({ phone });
    if (!trader)
      return res.status(401).json({ error: "Phone number not registered" });
    if (!(await trader.comparePin(pin)))
      return res.status(401).json({ error: "Incorrect PIN" });
    if (trader.status === "suspended")
      return res
        .status(403)
        .json({ error: "Your account is suspended. Contact MarketBoost." });
    const token = signToken(trader._id, "trader");
    res.json({ token, trader: trader.toPublic() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

// const router = require('express').Router();
// const jwt = require('jsonwebtoken');
// const Admin = require('../models/Admin');
// const Trader = require('../models/Trader');

// const signToken = (id, role) =>
//   jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

// // ── Utility: send OTP (SMS via Twilio or log to console in dev) ──
// async function sendOTP(phone, otp){
//   //formatphone number for termii
//   let formattedPhone = phone.replace(/^0/, '234');
//   if (!formattedPhone.startsWith('234') && !formattedPhone.startsWith('+')) {
//     formattedPhone = '234' + formattedPhone;
//   }
//   formattedPhone = formattedPhone.replace('+', '');

//   if (process.env.TERMII_API_KEY && process.env.NODE_ENV === 'production') {
//     const response = await fetch('https://v3.api.termii.com/api/sms/send', {
//       method: 'POST',
//       headers: {'Content-Type': 'application/json'},
//       body: JSON.stringify({
//         to: formattedPhone,
//         from: 'MarketBst',
//         sms: `Your MarketBoost verification code is: ${otp}. Valid for 10 minutes. Do not share this code.`,
//         type: 'plain',
//         channel: 'generic',
//         api_key: process.env.TERMII_API_KEY
//       })
//     });
//     const result = await response.json();
//     console.log('Termii SMS result:', result);
//   } else {
//     console.log(`\n OTP for ${phone}: ${otp}\n`);
//   }
// }
// // async function sendOTP(phone, otp) {
// //   if (process.env.TWILIO_ACCOUNT_SID && process.env.NODE_ENV === 'production') {
// //     const twilio = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
// //     await twilio.messages.create({
// //       body: `Your MarketBoost verification code is: ${otp}. Valid for 10 minutes.`,
// //       from: process.env.TWILIO_PHONE_NUMBER,
// //       to: phone
// //     });
// //   } else {
// //     // Dev mode — log to console
// //     console.log(`\n📱 OTP for ${phone}: ${otp}\n`);
// //   }
// // }

// // ════════════════════════════════════
// // ADMIN AUTH
// // ════════════════════════════════════

// // POST /api/auth/admin/setup — create first admin (one-time, protected by setup key)
// router.post('/admin/setup', async (req, res) => {
//   try {
//     const { name, email, password, setupKey } = req.body;
//     if (setupKey !== process.env.ADMIN_SETUP_KEY) {
//       return res.status(403).json({ error: 'Invalid setup key' });
//     }
//     const exists = await Admin.findOne({ email });
//     if (exists) return res.status(400).json({ error: 'Admin already exists' });

//     const admin = await Admin.create({ name, email, password, role: 'superadmin' });
//     const token = signToken(admin._id, 'admin');
//     res.status(201).json({ token, admin: admin.toPublic() });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // POST /api/auth/admin/login
// router.post('/admin/login', async (req, res) => {
//   try {
//     const { email, password } = req.body;
//     if (!email || !password) return res.status(400).json({ error: 'Email and password required' });

//     const admin = await Admin.findOne({ email });
//     if (!admin || !(await admin.comparePassword(password))) {
//       return res.status(401).json({ error: 'Invalid email or password' });
//     }

//     const token = signToken(admin._id, 'admin');
//     res.json({ token, admin: admin.toPublic() });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // ════════════════════════════════════
// // TRADER AUTH
// // ════════════════════════════════════

// // POST /api/auth/trader/register — trader self-registers
// router.post('/trader/register', async (req, res) => {
//   try {
//     const { fullName, phone, address, market, tradeType, pin } = req.body;
//     if (!fullName || !phone || !pin) {
//       return res.status(400).json({ error: 'Full name, phone, and PIN are required' });
//     }
//     if (pin.length !== 4 || !/^\d{4}$/.test(pin)) {
//       return res.status(400).json({ error: 'PIN must be exactly 4 digits' });
//     }

//     const exists = await Trader.findOne({ phone });
//     if (exists) return res.status(400).json({ error: 'Phone number already registered' });

//     // Generate OTP
//     const otp = Math.floor(1000 + Math.random() * 9000).toString();
//     const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

//     const trader = await Trader.create({
//       fullName, phone, address, market, tradeType, pin,
//       otp, otpExpires, isVerified: false
//     });

//     await sendOTP(phone, otp);

//     res.status(201).json({
//       message: 'Registration submitted. Enter the OTP sent to your phone.',
//       traderId: trader._id
//     });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // POST /api/auth/trader/verify-otp — verify phone with OTP
// router.post('/trader/verify-otp', async (req, res) => {
//   try {
//     const { phone, otp } = req.body;
//     const trader = await Trader.findOne({ phone });

//     if (!trader) return res.status(404).json({ error: 'Trader not found' });
//     if (trader.isVerified) return res.status(400).json({ error: 'Already verified' });
//     if (!trader.otp || trader.otp !== otp) {
//       return res.status(400).json({ error: 'Invalid OTP' });
//     }
//     if (trader.otpExpires < Date.now()) {
//       return res.status(400).json({ error: 'OTP expired. Request a new one.' });
//     }

//     trader.isVerified = true;
//     trader.otp = undefined;
//     trader.otpExpires = undefined;
//     await trader.save();

//     const token = signToken(trader._id, 'trader');
//     res.json({
//       message: 'Phone verified! Your application is under review.',
//       token,
//       trader: trader.toPublic()
//     });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // POST /api/auth/trader/login — trader login with phone + PIN
// router.post('/trader/login', async (req, res) => {
//   try {
//     const { phone, pin } = req.body;
//     if (!phone || !pin) return res.status(400).json({ error: 'Phone and PIN required' });

//     const trader = await Trader.findOne({ phone });
//     if (!trader) return res.status(401).json({ error: 'Phone number not registered' });
//     if (!trader.isVerified) return res.status(401).json({ error: 'Please verify your phone number first' });
//     if (!(await trader.comparePin(pin))) {
//       return res.status(401).json({ error: 'Incorrect PIN' });
//     }
//     if (trader.status === 'suspended') {
//       return res.status(403).json({ error: 'Your account is suspended. Contact MarketBoost.' });
//     }

//     const token = signToken(trader._id, 'trader');
//     res.json({ token, trader: trader.toPublic() });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// // POST /api/auth/trader/resend-otp
// router.post('/trader/resend-otp', async (req, res) => {
//   try {
//     const { phone } = req.body;
//     const trader = await Trader.findOne({ phone });
//     if (!trader) return res.status(404).json({ error: 'Trader not found' });
//     if (trader.isVerified) return res.status(400).json({ error: 'Already verified' });

//     const otp = Math.floor(1000 + Math.random() * 9000).toString();
//     trader.otp = otp;
//     trader.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
//     await trader.save();
//     await sendOTP(phone, otp);

//     res.json({ message: 'New OTP sent' });
//   } catch (err) {
//     res.status(500).json({ error: err.message });
//   }
// });

// module.exports = router;
