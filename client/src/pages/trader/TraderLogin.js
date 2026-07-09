import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { Btn, Input } from '../../components/shared/UI';

export default function TraderLogin() {
  const nav = useNavigate();
  const { loginTrader } = useAuth();
  const [phone, setPhone] = useState('');
  const [pin, setPin]     = useState('');
  const [loading, setLoading] = useState(false);

  const login = async () => {
    if (!phone || !pin) return toast.error('Enter your phone and PIN');
    setLoading(true);
    try {
      const res = await api.post('/auth/trader/login', { phone, pin });
      loginTrader(res.data.token, res.data.trader);
      toast.success(`Welcome back, ${res.data.trader.fullName.split(' ')[0]}! 👋`);
      nav('/my-account');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', background:'#0F1C14', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:20 }}>
      <div style={{ width:'100%', maxWidth:360 }}>
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'1.6rem', color:'#fff', marginBottom:4 }}>
            Market<span style={{ color:'#D4A017' }}>Boost</span>
          </div>
          <div style={{ color:'#7AAA8A', fontSize:'0.85rem' }}>Sign in to your account</div>
        </div>

        <div style={{ background:'#fff', borderRadius:16, padding:22 }}>
          <Input
            label="Phone Number"
            type="tel"
            placeholder="08012345678"
            value={phone}
            onChange={e => setPhone(e.target.value)}
          />
          <Input
            label="Your 4-digit PIN"
            type="password"
            inputMode="numeric"
            maxLength={4}
            placeholder="••••"
            value={pin}
            onChange={e => setPin(e.target.value)}
          />
          <Btn full onClick={login} disabled={loading}>
            {loading ? 'Signing in...' : '🔓 Sign In'}
          </Btn>
        </div>

        <div style={{ textAlign:'center', marginTop:18, fontSize:'0.82rem', color:'#7AAA8A' }}>
          Not registered yet?{' '}
          <span style={{ color:'#D4A017', fontWeight:600, cursor:'pointer' }} onClick={() => nav('/register')}>Register here</span>
        </div>
        <div style={{ textAlign:'center', marginTop:10, fontSize:'0.78rem', color:'#607068', cursor:'pointer' }} onClick={() => nav('/')}>
          ← Back to home
        </div>
      </div>
    </div>
  );
}
