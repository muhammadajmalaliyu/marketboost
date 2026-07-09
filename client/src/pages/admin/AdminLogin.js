import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { Btn, Input } from '../../components/shared/UI';

export default function AdminLogin() {
  const nav = useNavigate();
  const { loginAdmin } = useAuth();
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);

  const login = async () => {
    if (!email || !password) return toast.error('Enter email and password');
    setLoading(true);
    try {
      const res = await api.post('/auth/admin/login', { email, password });
      loginAdmin(res.data.token, res.data.admin);
      toast.success('Welcome back, ' + res.data.admin.name);
      nav('/admin');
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
          <div style={{ color:'#7AAA8A', fontSize:'0.85rem' }}>Admin Portal</div>
        </div>

        <div style={{ background:'#fff', borderRadius:16, padding:22 }}>
          <div style={{ textAlign:'center', marginBottom:18 }}>
            <div style={{ fontSize:'2rem' }}>🔐</div>
            <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'1rem', marginTop:6 }}>Admin Sign In</div>
          </div>
          <Input label="Email Address" type="email" placeholder="admin@marketboost.ng" value={email} onChange={e => setEmail(e.target.value)} />
          <Input label="Password" type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} />
          <Btn full onClick={login} disabled={loading} style={{ marginTop:4 }}>
            {loading ? 'Signing in...' : '🔓 Sign In to Admin'}
          </Btn>
        </div>

        <div style={{ textAlign:'center', marginTop:18, fontSize:'0.78rem', color:'#607068', cursor:'pointer' }} onClick={() => nav('/')}>
          ← Back to public site
        </div>
      </div>
    </div>
  );
}
