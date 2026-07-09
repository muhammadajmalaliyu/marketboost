import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../../utils/api';
import { Card, CardTitle, Btn, ProgressBar, Spinner, Empty, fmt } from '../../components/shared/UI';

export default function AdminCollection() {
  const nav = useNavigate();
  const [sheet, setSheet]   = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState({});

  const load = async () => {
    setLoading(true);
    try {
      const res = await api.get('/admin/collection/today');
      setSheet(res.data);
    } catch { toast.error('Failed to load collection sheet'); }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const recordOne = async (loanId) => {
    setPaying(p => ({ ...p, [loanId]: true }));
    try {
      await api.post('/admin/loans/' + loanId + '/payment', { amount: sheet.sheet.find(r => r.loanId === loanId)?.dailyAmount, date: new Date() });
      toast.success('Payment recorded ✓');
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
    setPaying(p => ({ ...p, [loanId]: false }));
  };

  const markAll = async () => {
    try {
      const res = await api.post('/admin/loans/bulk-payment', { date: new Date() });
      toast.success(`${res.data.count} payments recorded ✓`);
      load();
    } catch (err) { toast.error(err.response?.data?.error || 'Failed'); }
  };

  if (loading) return <Spinner />;
  if (!sheet)  return <div style={{ padding:20, color:'#C0392B' }}>Failed to load</div>;

  const done = sheet.sheet.filter(r => r.collected).length;
  const pct  = sheet.count ? Math.round((done / sheet.count) * 100) : 0;

  return (
    <>
      <div style={{ marginBottom:14 }}>
        <div style={{ fontFamily:'Sora,sans-serif', fontSize:'1rem', fontWeight:700 }}>Today's Collection</div>
        <div style={{ fontSize:'0.78rem', color:'#7A8C82' }}>{new Date().toLocaleDateString('en-NG', { weekday:'long', day:'numeric', month:'long' })}</div>
      </div>

      {/* Summary banner */}
      <div style={{ background:'#1A7A4A', borderRadius:12, padding:16, marginBottom:14, color:'#fff' }}>
        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:10 }}>
          <div><div style={{ fontSize:'0.72rem', opacity:0.8 }}>Target Today</div><div style={{ fontFamily:'Sora,sans-serif', fontSize:'1.4rem', fontWeight:700 }}>{fmt(sheet.totalTarget)}</div></div>
          <div style={{ textAlign:'right' }}><div style={{ fontSize:'0.72rem', opacity:0.8 }}>Collected</div><div style={{ fontFamily:'Sora,sans-serif', fontSize:'1.4rem', fontWeight:700, color:'#D4A017' }}>{fmt(sheet.totalCollected)}</div></div>
        </div>
        <ProgressBar percent={pct} gold />
        <div style={{ fontSize:'0.75rem', opacity:0.8, marginTop:6, textAlign:'center' }}>{done} of {sheet.count} collected ({pct}%)</div>
      </div>

      {/* Actions */}
      <div style={{ display:'flex', gap:10, marginBottom:14 }}>
        <Btn sm variant="gold" onClick={markAll}>✅ Mark All Collected</Btn>
        <Btn sm variant="outline" onClick={load}>🔄 Refresh</Btn>
      </div>

      {sheet.count === 0 && <Empty icon="📋" title="No active loans to collect today" />}

      {/* Collection rows */}
      {sheet.sheet.map(row => (
        <Card key={row.loanId} style={{ opacity: row.collected ? 0.7 : 1 }}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start' }}>
            <div style={{ flex:1, cursor:'pointer' }} onClick={() => nav('/admin/traders/' + row.trader._id)}>
              <div style={{ fontWeight:600, fontSize:'0.92rem', display:'flex', alignItems:'center', gap:8 }}>
                {row.collected && <span style={{ color:'#1A7A4A' }}>✓</span>}
                {row.trader?.fullName}
              </div>
              <div style={{ fontSize:'0.75rem', color:'#7A8C82', marginTop:2 }}>
                📞 {row.trader?.phone}
              </div>
              <div style={{ fontSize:'0.75rem', color:'#7A8C82' }}>
                📍 {row.trader?.address || row.trader?.market || 'No address'}
              </div>
              <div style={{ fontSize:'0.75rem', color:'#7A8C82', marginTop:4 }}>
                Progress: {fmt(row.totalPaid)} / {fmt(row.totalRepay)} ({row.progressPercent}%)
              </div>
              <div style={{ marginTop:6 }}>
                <ProgressBar percent={row.progressPercent} />
              </div>
            </div>
            <div style={{ marginLeft:12, textAlign:'right' }}>
              <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, color:'#1A7A4A', fontSize:'1rem', marginBottom:6 }}>{fmt(row.dailyAmount)}</div>
              {row.collected ? (
                <div style={{ background:'#E6F5ED', color:'#1A7A4A', fontSize:'0.72rem', fontWeight:600, padding:'4px 10px', borderRadius:20 }}>
                  Paid ✓
                </div>
              ) : (
                <button
                  onClick={() => recordOne(row.loanId)}
                  disabled={paying[row.loanId]}
                  style={{ background:'#1A7A4A', color:'#fff', border:'none', borderRadius:8, padding:'7px 12px', fontSize:'0.78rem', fontWeight:600, cursor:'pointer', fontFamily:'inherit', opacity: paying[row.loanId] ? 0.6 : 1 }}
                >
                  {paying[row.loanId] ? '...' : 'Collect'}
                </button>
              )}
            </div>
          </div>
        </Card>
      ))}
    </>
  );
}
