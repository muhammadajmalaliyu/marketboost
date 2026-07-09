import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { Card, Badge, ProgressBar, Spinner, Empty, fmt } from '../../components/shared/UI';

export default function AdminLoans() {
  const nav = useNavigate();
  const [loans, setLoans]   = useState([]);
  const [filter, setFilter] = useState('active');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api.get('/admin/loans', { params: { status: filter || undefined } })
      .then(r => { setLoans(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [filter]);

  if (loading) return <Spinner />;

  return (
    <>
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:14 }}>
        <div style={{ fontFamily:'Sora,sans-serif', fontSize:'1rem', fontWeight:700 }}>Loans ({loans.length})</div>
        <select value={filter} onChange={e => setFilter(e.target.value)} style={{ padding:'7px 12px', border:'1.5px solid #D6E8DC', borderRadius:8, fontFamily:'inherit', fontSize:'0.82rem', background:'#fff' }}>
          <option value="active">Active</option>
          <option value="completed">Completed</option>
          <option value="">All</option>
        </select>
      </div>

      {loans.length === 0 && <Empty icon="💳" title="No loans found" />}

      {loans.map(loan => (
        <Card key={loan._id} style={{ cursor:'pointer' }} onClick={() => nav('/admin/traders/' + loan.trader._id)}>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:8 }}>
            <div>
              <div style={{ fontWeight:600, fontSize:'0.92rem' }}>{loan.trader?.fullName}</div>
              <div style={{ fontSize:'0.75rem', color:'#7A8C82' }}>{loan.trader?.phone} · {loan.trader?.market || '—'}</div>
            </div>
            <Badge color={loan.status==='completed'?'gold':loan.status==='active'?'green':'grey'}>
              {loan.status === 'completed' ? '✅ Done' : loan.status === 'active' ? '🔄 Active' : loan.status}
            </Badge>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.8rem', marginBottom:8 }}>
            <span>Cycle {loan.cycle} · {fmt(loan.principal)}</span>
            <span style={{ color:'#1A7A4A' }}>{fmt(loan.totalPaid)} / {fmt(loan.totalRepay)}</span>
          </div>
          <ProgressBar percent={loan.progressPercent} gold={loan.progressPercent >= 100} />
        </Card>
      ))}
    </>
  );
}
