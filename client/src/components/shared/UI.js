import React from 'react';

const s = {
  // Buttons
  btnBase: { display:'inline-flex', alignItems:'center', justifyContent:'center', gap:6, padding:'11px 22px', borderRadius:10, fontFamily:'inherit', fontWeight:600, fontSize:'0.9rem', border:'none', cursor:'pointer', transition:'all 0.15s', width:'auto' },
  // Cards
  card: { background:'#fff', borderRadius:12, padding:16, marginBottom:14, border:'1px solid #D6E8DC', boxShadow:'0 2px 8px rgba(15,28,20,0.06)' },
};

export const Btn = ({ children, variant='primary', full, sm, onClick, disabled, type='button', style={} }) => {
  const variants = {
    primary: { background:'#1A7A4A', color:'#fff' },
    gold:    { background:'#D4A017', color:'#fff' },
    outline: { background:'transparent', border:'1.5px solid #1A7A4A', color:'#1A7A4A' },
    danger:  { background:'#C0392B', color:'#fff' },
    ghost:   { background:'transparent', color:'#7A8C82' },
  };
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        ...s.btnBase,
        ...variants[variant],
        width: full ? '100%' : 'auto',
        padding: sm ? '7px 14px' : '11px 22px',
        fontSize: sm ? '0.82rem' : '0.9rem',
        opacity: disabled ? 0.6 : 1,
        ...style
      }}
    >
      {children}
    </button>
  );
};

export const Card = ({ children, style={} }) => (
  <div style={{ ...s.card, ...style }}>{children}</div>
);

export const CardTitle = ({ children }) => (
  <div style={{ fontFamily:'Sora,sans-serif', fontSize:'0.78rem', fontWeight:600, color:'#7A8C82', textTransform:'uppercase', letterSpacing:'0.5px', marginBottom:12 }}>
    {children}
  </div>
);

export const Input = ({ label, error, ...props }) => (
  <div style={{ marginBottom:14 }}>
    {label && <label style={{ display:'block', fontSize:'0.82rem', fontWeight:500, color:'#3A5242', marginBottom:5 }}>{label}</label>}
    <input
      style={{
        width:'100%', padding:'10px 12px', border:`1.5px solid ${error ? '#C0392B' : '#D6E8DC'}`,
        borderRadius:8, fontSize:'0.9rem', color:'#0F1C14', background:'#fff', outline:'none',
        fontFamily:'inherit'
      }}
      {...props}
    />
    {error && <div style={{ color:'#C0392B', fontSize:'0.78rem', marginTop:4 }}>{error}</div>}
  </div>
);

export const Select = ({ label, children, ...props }) => (
  <div style={{ marginBottom:14 }}>
    {label && <label style={{ display:'block', fontSize:'0.82rem', fontWeight:500, color:'#3A5242', marginBottom:5 }}>{label}</label>}
    <select style={{ width:'100%', padding:'10px 12px', border:'1.5px solid #D6E8DC', borderRadius:8, fontSize:'0.9rem', background:'#fff', fontFamily:'inherit' }} {...props}>
      {children}
    </select>
  </div>
);

export const Badge = ({ children, color='green' }) => {
  const colors = {
    green:  { background:'#E6F5ED', color:'#1A7A4A' },
    gold:   { background:'#FFF8E1', color:'#8a6200' },
    red:    { background:'#FDECEA', color:'#C0392B' },
    grey:   { background:'#f0f4f1', color:'#7A8C82' },
    blue:   { background:'#EEF2FF', color:'#4338CA' },
  };
  return (
    <span style={{ ...colors[color], fontSize:'0.7rem', fontWeight:600, padding:'3px 9px', borderRadius:20 }}>
      {children}
    </span>
  );
};

export const StatBox = ({ label, value, highlight, gold }) => (
  <div style={{
    background: highlight ? '#1A7A4A' : gold ? '#D4A017' : '#fff',
    borderRadius:12, padding:'14px 12px',
    border: `1px solid ${highlight ? '#1A7A4A' : gold ? '#D4A017' : '#D6E8DC'}`,
  }}>
    <div style={{ fontSize:'0.72rem', color: (highlight||gold) ? 'rgba(255,255,255,0.8)' : '#7A8C82', marginBottom:4 }}>{label}</div>
    <div style={{ fontFamily:'Sora,sans-serif', fontSize:'1.3rem', fontWeight:700, color:(highlight||gold)?'#fff':'#0F1C14' }}>{value}</div>
  </div>
);

export const ProgressBar = ({ percent, gold }) => (
  <div style={{ height:8, background:'#D6E8DC', borderRadius:4, overflow:'hidden' }}>
    <div style={{ height:'100%', width:`${Math.min(100,percent)}%`, background: gold||percent>=100 ? '#D4A017' : '#24A362', borderRadius:4, transition:'width 0.3s' }} />
  </div>
);

export const Spinner = () => (
  <div style={{ display:'flex', justifyContent:'center', padding:40 }}>
    <div style={{ width:32, height:32, border:'3px solid #D6E8DC', borderTopColor:'#1A7A4A', borderRadius:'50%', animation:'spin 0.8s linear infinite' }} />
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);

export const Empty = ({ icon='📭', title, action }) => (
  <div style={{ textAlign:'center', padding:'40px 20px', color:'#7A8C82' }}>
    <div style={{ fontSize:'2.5rem', marginBottom:10 }}>{icon}</div>
    <p style={{ fontSize:'0.88rem', marginBottom: action ? 16 : 0 }}>{title}</p>
    {action}
  </div>
);

export const fmt = (n) => '₦' + Number(n || 0).toLocaleString();
