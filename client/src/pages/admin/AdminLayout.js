import React from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const navItems = [
  { path:'/admin',            icon:'📈', label:'Dashboard' },
  { path:'/admin/collection', icon:'📋', label:'Collect Today' },
  { path:'/admin/traders',    icon:'👥', label:'Traders' },
  { path:'/admin/loans',      icon:'💳', label:'Loans' },
];

export default function AdminLayout() {
  const nav = useNavigate();
  const loc = useLocation();
  const { admin, logoutAdmin } = useAuth();

  const logout = () => { logoutAdmin(); nav('/admin/login'); };

  return (
    <div style={{ minHeight:'100vh', background:'#F4FAF6' }}>
      {/* Top header */}
      <header style={{ background:'#0F1C14', padding:'12px 20px', display:'flex', justifyContent:'space-between', alignItems:'center', position:'sticky', top:0, zIndex:100 }}>
        <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'1.15rem', color:'#fff' }}>
          Market<span style={{ color:'#D4A017' }}>Boost</span>
          <span style={{ fontSize:'0.65rem', color:'#607068', marginLeft:8, fontFamily:'DM Sans,sans-serif', fontWeight:400 }}>ADMIN</span>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ fontSize:'0.78rem', color:'#7AAA8A' }}>{admin?.name}</div>
          <button onClick={logout} style={{ background:'none', border:'1px solid #2a4030', color:'#7AAA8A', padding:'5px 12px', borderRadius:20, fontSize:'0.72rem', cursor:'pointer', fontFamily:'inherit' }}>
            Sign Out
          </button>
        </div>
      </header>

      {/* Bottom nav tabs */}
      <nav style={{ display:'flex', background:'#0F1C14', borderTop:'1px solid #1E3024', position:'sticky', top:52, zIndex:99 }}>
        {navItems.map(item => {
          const active = item.path === '/admin' ? loc.pathname === '/admin' : loc.pathname.startsWith(item.path);
          return (
            <div key={item.path} onClick={() => nav(item.path)} style={{ flex:1, padding:'10px 4px', textAlign:'center', fontSize:'0.7rem', fontWeight:500, cursor:'pointer', color: active ? '#D4A017' : '#607068', borderBottom: active ? '3px solid #D4A017' : '3px solid transparent', transition:'all 0.2s', whiteSpace:'nowrap' }}>
              {item.icon} {item.label}
            </div>
          );
        })}
      </nav>

      <div style={{ padding:16 }}>
        <Outlet />
      </div>
    </div>
  );
}
