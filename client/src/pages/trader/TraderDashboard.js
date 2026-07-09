import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { Card, CardTitle, Badge, StatBox, ProgressBar, Spinner, fmt } from '../../components/shared/UI';

export default function TraderDashboard() {
  const nav = useNavigate();
  const { trader, logoutTrader } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('home');

  useEffect(() => {
    api.get('/trader/me').then(r => {
      setData(r.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const logout = () => { logoutTrader(); nav('/'); };

  const statusBadge = (s) => {
    if (s === 'active') return <Badge color="green">✅ Active</Badge>;
    if (s === 'pending') return <Badge color="gold">⏳ Pending Review</Badge>;
    if (s === 'suspended') return <Badge color="red">🚫 Suspended</Badge>;
  };

  if (loading) return (
    <div style={{ minHeight:'100vh', background:'#F4FAF6', display:'flex', alignItems:'center', justifyContent:'center' }}>
      <Spinner />
    </div>
  );

  const loan = data?.activeLoan;
  const firstName = trader?.fullName?.split(' ')[0] || 'Trader';

  return (
    <div style={{ minHeight:'100vh', background:'#F4FAF6' }}>
      {/* Header */}
      <header style={{ background:'#0F1C14', padding:'14px 20px', display:'flex', justifyContent:'space-between', alignItems:'center', position:'sticky', top:0, zIndex:100 }}>
        <div>
          <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'1.1rem', color:'#fff' }}>
            Market<span style={{ color:'#D4A017' }}>Boost</span>
          </div>
          <div style={{ fontSize:'0.72rem', color:'#7AAA8A' }}>Hi, {firstName} 👋</div>
        </div>
        <button onClick={logout} style={{ background:'none', border:'1px solid #2a4030', color:'#7AAA8A', padding:'5px 12px', borderRadius:20, fontSize:'0.72rem', cursor:'pointer', fontFamily:'inherit' }}>
          Sign Out
        </button>
      </header>

      {/* Tabs */}
      <nav style={{ display:'flex', background:'#0F1C14', borderTop:'1px solid #1E3024' }}>
        {[['home','🏠 Home'],['loans','💳 My Loans'],['profile','👤 Profile']].map(([t, label]) => (
          <div key={t} onClick={() => setTab(t)} style={{ flex:1, padding:'11px 8px', textAlign:'center', fontSize:'0.75rem', fontWeight:500, cursor:'pointer', color: tab===t ? '#D4A017' : '#607068', borderBottom: tab===t ? '3px solid #D4A017' : '3px solid transparent', transition:'all 0.2s', whiteSpace:'nowrap' }}>
            {label}
          </div>
        ))}
      </nav>

      <div style={{ padding:16 }}>

        {/* HOME TAB */}
        {tab === 'home' && (
          <>
            {/* Account status */}
            <Card>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:10 }}>
                <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'1rem' }}>{trader?.fullName}</div>
                {statusBadge(data?.trader?.status)}
              </div>
              <div style={{ fontSize:'0.8rem', color:'#7A8C82' }}>
                📍 {trader?.market || 'No market set'} &nbsp;·&nbsp; 🛒 {trader?.tradeType || 'Trader'}
              </div>
            </Card>

            {/* Pending state */}
            {data?.trader?.status === 'pending' && (
              <div style={{ background:'#FFF8E1', border:'1px solid #D4A017', borderRadius:12, padding:16, marginBottom:14, textAlign:'center' }}>
                <div style={{ fontSize:'2rem', marginBottom:8 }}>⏳</div>
                <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, fontSize:'0.95rem', color:'#8a6200', marginBottom:6 }}>Application Under Review</div>
                <div style={{ fontSize:'0.82rem', color:'#7A8C82', lineHeight:1.6 }}>
                  Your registration has been received. Our team will review and activate your account within 24 hours. We'll notify you by phone.
                </div>
              </div>
            )}

            {/* Active loan */}
            {loan && (
              <>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
                  <StatBox label="Loan Amount" value={fmt(loan.principal)} highlight />
                  <StatBox label="Total to Repay" value={fmt(loan.totalRepay)} gold />
                  <StatBox label="Amount Paid" value={fmt(loan.totalPaid)} />
                  <StatBox label="Balance Left" value={fmt(loan.totalRepay - loan.totalPaid)} />
                </div>
                <Card>
                  <CardTitle>📊 Repayment Progress</CardTitle>
                  <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.82rem', marginBottom:8 }}>
                    <span>{fmt(loan.totalPaid)} paid</span>
                    <span style={{ color:'#C0392B' }}>{fmt(loan.totalRepay - loan.totalPaid)} left</span>
                  </div>
                  <ProgressBar percent={loan.progressPercent} gold={loan.progressPercent >= 100} />
                  <div style={{ textAlign:'center', fontSize:'0.78rem', color:'#7A8C82', marginTop:8 }}>
                    {loan.progressPercent}% complete · ₦{loan.dailyAmount}/day
                  </div>
                </Card>
              </>
            )}

            {/* No active loan */}
            {data?.trader?.status === 'active' && !loan && (
              <Card style={{ textAlign:'center', padding:'28px 16px' }}>
                <div style={{ fontSize:'2.5rem', marginBottom:10 }}>💰</div>
                <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700, marginBottom:6 }}>No Active Loan</div>
                <div style={{ fontSize:'0.82rem', color:'#7A8C82', lineHeight:1.6 }}>
                  You currently have no active loan. If you completed your last cycle, your next loan will be disbursed soon. Contact your MarketBoost representative for assistance.
                </div>
                {data?.totalCycles > 0 && (
                  <div style={{ marginTop:12, padding:'8px 12px', background:'#E6F5ED', borderRadius:8, fontSize:'0.8rem', color:'#1A7A4A', fontWeight:600 }}>
                    ✅ {data.totalCycles} loan cycle{data.totalCycles > 1 ? 's' : ''} completed — great record!
                  </div>
                )}
              </Card>
            )}
          </>
        )}

        {/* LOANS TAB */}
        {tab === 'loans' && (
          <>
            {data?.loanHistory?.length === 0 && (
              <Card style={{ textAlign:'center', padding:'40px 16px' }}>
                <div style={{ fontSize:'2rem', marginBottom:10 }}>📋</div>
                <div style={{ color:'#7A8C82', fontSize:'0.88rem' }}>No loan history yet</div>
              </Card>
            )}
            {data?.loanHistory?.map(loan => (
              <Card key={loan._id}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:10 }}>
                  <div>
                    <div style={{ fontFamily:'Sora,sans-serif', fontWeight:700 }}>Cycle {loan.cycle}</div>
                    <div style={{ fontSize:'0.78rem', color:'#7A8C82' }}>Started {new Date(loan.startDate).toLocaleDateString('en-NG')}</div>
                  </div>
                  <Badge color={loan.status==='completed'?'gold':loan.status==='active'?'green':'grey'}>
                    {loan.status === 'completed' ? '✅ Completed' : loan.status === 'active' ? '🔄 Active' : loan.status}
                  </Badge>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, fontSize:'0.82rem', marginBottom:10 }}>
                  <div><span style={{ color:'#7A8C82' }}>Loan: </span><strong>{fmt(loan.principal)}</strong></div>
                  <div><span style={{ color:'#7A8C82' }}>Repay: </span><strong>{fmt(loan.totalRepay)}</strong></div>
                  <div><span style={{ color:'#7A8C82' }}>Paid: </span><strong style={{ color:'#1A7A4A' }}>{fmt(loan.totalPaid)}</strong></div>
                  <div><span style={{ color:'#7A8C82' }}>Left: </span><strong style={{ color: loan.status==='completed' ? '#1A7A4A' : '#C0392B' }}>{fmt(Math.max(0, loan.totalRepay - loan.totalPaid))}</strong></div>
                </div>
                <ProgressBar percent={loan.progressPercent} gold={loan.progressPercent >= 100} />

                {/* Recent payments */}
                {loan.payments?.length > 0 && (
                  <div style={{ marginTop:12 }}>
                    <div style={{ fontSize:'0.75rem', fontWeight:600, color:'#7A8C82', marginBottom:6, textTransform:'uppercase', letterSpacing:'0.5px' }}>Recent Payments</div>
                    {loan.payments.slice(-5).reverse().map(p => (
                      <div key={p._id} style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', borderBottom:'1px solid #D6E8DC', fontSize:'0.8rem' }}>
                        <span style={{ color:'#7A8C82' }}>{new Date(p.date).toLocaleDateString('en-NG')}</span>
                        <span style={{ color:'#1A7A4A', fontWeight:600 }}>+{fmt(p.amount)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </>
        )}

        {/* PROFILE TAB */}
        {tab === 'profile' && (
          <Card>
            <CardTitle>👤 Your Profile</CardTitle>
            {[
              ['Full Name', trader?.fullName],
              ['Phone', trader?.phone],
              ['Address', trader?.address || 'Not set'],
              ['Market', trader?.market || 'Not set'],
              ['What You Sell', trader?.tradeType || 'Not set'],
              ['Account Status', data?.trader?.status],
              ['Total Loan Cycles', data?.totalCycles || 0],
              ['Member Since', new Date(trader?.createdAt).toLocaleDateString('en-NG')],
            ].map(([label, value]) => (
              <div key={label} style={{ display:'flex', justifyContent:'space-between', padding:'10px 0', borderBottom:'1px solid #D6E8DC', fontSize:'0.88rem' }}>
                <span style={{ color:'#7A8C82' }}>{label}</span>
                <span style={{ fontWeight:500, textAlign:'right', maxWidth:'60%' }}>{String(value)}</span>
              </div>
            ))}
            <div style={{ marginTop:16, padding:'12px', background:'#E6F5ED', borderRadius:8, fontSize:'0.78rem', color:'#1A7A4A', textAlign:'center', lineHeight:1.5 }}>
              To update your details or report an issue,<br />contact your MarketBoost representative.
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
