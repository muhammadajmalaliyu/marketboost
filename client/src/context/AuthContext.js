import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [admin, setAdmin]   = useState(null);
  const [trader, setTrader] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const adminToken  = localStorage.getItem('mb_admin_token');
    const traderToken = localStorage.getItem('mb_trader_token');
    const adminData   = localStorage.getItem('mb_admin_data');
    const traderData  = localStorage.getItem('mb_trader_data');

    if (adminToken && adminData)   setAdmin(JSON.parse(adminData));
    if (traderToken && traderData) setTrader(JSON.parse(traderData));
    setLoading(false);
  }, []);

  const loginAdmin = (token, adminData) => {
    localStorage.setItem('mb_admin_token', token);
    localStorage.setItem('mb_admin_data', JSON.stringify(adminData));
    setAdmin(adminData);
  };

  const loginTrader = (token, traderData) => {
    localStorage.setItem('mb_trader_token', token);
    localStorage.setItem('mb_trader_data', JSON.stringify(traderData));
    setTrader(traderData);
  };

  const logoutAdmin = () => {
    localStorage.removeItem('mb_admin_token');
    localStorage.removeItem('mb_admin_data');
    setAdmin(null);
  };

  const logoutTrader = () => {
    localStorage.removeItem('mb_trader_token');
    localStorage.removeItem('mb_trader_data');
    setTrader(null);
  };

  return (
    <AuthContext.Provider value={{ admin, trader, loading, loginAdmin, loginTrader, logoutAdmin, logoutTrader }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
