const jwt = require('jsonwebtoken');
const Admin = require('../models/Admin');
const Trader = require('../models/Trader');

// Verify any JWT and attach user to req
const verifyToken = (token) => {
  try {
    return jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return null;
  }
};

const getToken = (req) => {
  const auth = req.headers.authorization;
  if (auth && auth.startsWith('Bearer ')) return auth.slice(7);
  return null;
};

// Admin-only middleware
exports.requireAdmin = async (req, res, next) => {
  const token = getToken(req);
  if (!token) return res.status(401).json({ error: 'No token provided' });

  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== 'admin') {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const admin = await Admin.findById(decoded.id);
  if (!admin) return res.status(401).json({ error: 'Admin not found' });

  req.admin = admin;
  next();
};

// Trader-only middleware
exports.requireTrader = async (req, res, next) => {
  const token = getToken(req);
  if (!token) return res.status(401).json({ error: 'No token provided' });

  const decoded = verifyToken(token);
  if (!decoded || decoded.role !== 'trader') {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }

  const trader = await Trader.findById(decoded.id);
  if (!trader) return res.status(401).json({ error: 'Trader not found' });
  if (trader.status === 'suspended') {
    return res.status(403).json({ error: 'Your account has been suspended. Contact MarketBoost.' });
  }

  req.trader = trader;
  next();
};
