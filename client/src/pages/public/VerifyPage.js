import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { Btn } from '../../components/shared/UI';

export default function VerifyPage() {
  const nav = useNavigate();
  const { state } = useLocation();
  const { loginTrader } = useAuth();
  const phone = state?.phone || '';
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);

  const verify = async () => {
    if (otp.length !== 4) return toast.error('Enter the 4-digit OTP');
    setLoading(true);
    try {
      const res = await api.post('/auth/trader/verify-otp', { phone, otp });
      loginTrader(res.data.token, res.data.trader);
      toast.success('Phone verified! Welcome to MarketBoost 🎉');
      nav('/my-account');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Verification failed');
    } finally {
      setLoading(false);
    }
  };

  const resend = async () => {
    try {
      await api.post('/auth/trader/resend-otp', { phone });
      toast.success('New OTP sent to your phone');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to resend');
    }
  };

  return (
    <div style={{ minHeight:'100vh', background:'#F4FAF6', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ width:'100%', maxWidth:340, textAlign:'center' }}>
        <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'1.4rem', color:'#0F1C14', marginBottom:4 }}>
          Market<span style={{ color:'#D4A017' }}>Boost</span>
        </div>
        <div style={{ fontSize:'3rem', margin:'20px 0 10px' }}>📱</div>
        <h2 style={{ fontFamily:'Sora,sans-serif', fontSize:'1.2rem', fontWeight:700, marginBottom:8 }}>Verify Your Phone</h2>
        <p style={{ color:'#7A8C82', fontSize:'0.85rem', marginBottom:4 }}>We sent a 4-digit code to</p>
        <p style={{ color:'#1A7A4A', fontWeight:600, marginBottom:24 }}>{phone}</p>

        <input
          type="number"
          placeholder="Enter OTP"
          value={otp}
          onChange={e => setOtp(e.target.value.slice(0,4))}
          style={{ width:'100%', padding:'14px', textAlign:'center', fontSize:'1.5rem', letterSpacing:'0.5rem', border:'2px solid #D6E8DC', borderRadius:10, fontFamily:'Sora,sans-serif', outline:'none', marginBottom:14 }}
        />

        <Btn full onClick={verify} disabled={loading}>
          {loading ? 'Verifying...' : '✅ Verify Phone'}
        </Btn>

        <p style={{ marginTop:16, fontSize:'0.82rem', color:'#7A8C82' }}>
          Didn't get it?{' '}
          <span style={{ color:'#1A7A4A', fontWeight:600, cursor:'pointer' }} onClick={resend}>Resend OTP</span>
        </p>
        <p style={{ marginTop:10, fontSize:'0.78rem', color:'#7A8C82' }}>
          <span style={{ cursor:'pointer' }} onClick={() => nav('/')}>← Back to home</span>
        </p>
      </div>
    </div>
  );
}
