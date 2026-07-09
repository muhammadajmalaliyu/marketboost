import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { Card, CardTitle, StatBox, Spinner, fmt } from '../../components/shared/UI';

export default function AdminDashboard() {
  const nav = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard').then(r => {
      setStats(r.data.stats);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (!stats)  return <div style={{ color:'#C0392B', padding:20 }}>Failed to load dashboard</div>;

  return (
    <>
      <div style={{ marginBottom:16 }}>
        <div style={{ fontFamily:'Sora,sans-serif', fontSize:'1.1rem', fontWeight:700 }}>Good {getGreeting()}, Admin 👋</div>
        <div style={{ fontSize:'0.82rem', color:'#7A8C82' }}>{new Date().toLocaleDateString('en-NG', { weekday:'long', year:'numeric', month:'long', day:'numeric' })}</div>
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
        <StatBox label="Total Capital Out" value={fmt(stats.totalLoaned)} highlight />
        <StatBox label="Total Profit" value={fmt(stats.totalProfit)} gold />
        <StatBox label="Active Loans" value={stats.activeLoans} />
        <StatBox label="Collected Today" value={fmt(stats.todayCollected)} />
      </div>

      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
        <StatBox label="Total Collected" value={fmt(stats.totalCollected)} />
        <StatBox label="Outstanding" value={fmt(stats.outstanding)} />
        <StatBox label="Active Traders" value={stats.activeTraders} />
        <StatBox label="Pending Review" value={stats.pendingTraders} />
      </div>

      <Card>
        <CardTitle>⚡ Quick Actions</CardTitle>
        <div style={{ display:'flex', gap:10, flexWrap:'wrap' }}>
          {[
            ['📋 Collect Today', '/admin/collection', '#1A7A4A'],
            ['👥 View Traders',  '/admin/traders',    '#D4A017'],
            ['💳 Manage Loans',  '/admin/loans',      '#0F1C14'],
          ].map(([label, path, bg]) => (
            <button key={path} onClick={() => nav(path)} style={{ flex:1, minWidth:90, padding:'10px 8px', background:bg, color:'#fff', border:'none', borderRadius:8, fontFamily:'inherit', fontWeight:600, fontSize:'0.78rem', cursor:'pointer' }}>
              {label}
            </button>
          ))}
        </div>
      </Card>

      {stats.pendingTraders > 0 && (
        <div onClick={() => nav('/admin/traders?status=pending')} style={{ background:'#FFF8E1', border:'1px solid #D4A017', borderRadius:12, padding:14, cursor:'pointer', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <div>
            <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'0.9rem', color:'#8a6200' }}>⚠️ {stats.pendingTraders} Pending Application{stats.pendingTraders > 1 ? 's' : ''}</div>
            <div style={{ fontSize:'0.78rem', color:'#7A8C82', marginTop:2 }}>Tap to review and approve</div>
          </div>
          <div style={{ color:'#D4A017', fontSize:'1.2rem' }}>→</div>
        </div>
      )}
    </>
  );
}

function getGreeting() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
