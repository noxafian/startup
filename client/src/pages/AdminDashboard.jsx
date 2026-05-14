import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Sidebar from '../components/Sidebar'
import { StatusBadge, formatDate, formatAmount } from '../components/StatusBadge'
import API from '../api/axios'
import {
  FolderKanban, Clock, CheckCircle2, RefreshCw, Trophy, Users,
  Briefcase, Shield, ArrowRight, Loader2, TrendingUp, AlertCircle,
  Calendar, DollarSign, User, Tag, Activity, Zap, Target, Eye,
} from 'lucide-react'

const S = {
  page: { display:'flex', minHeight:'100vh', background:'#060818' },
  main: { flex:1, padding:'36px 40px', overflowY:'auto' },
  card: {
    background:'rgba(255,255,255,0.03)',
    border:'1px solid rgba(255,255,255,0.07)',
    borderRadius:'16px',
    padding:'24px',
    position:'relative',
    overflow:'hidden',
  },
  num: { fontSize:'40px', fontWeight:800, color:'#f1f5f9', lineHeight:1, fontFamily:'Inter,sans-serif', letterSpacing:'-1px' },
  label: { fontSize:'13px', color:'#64748b', fontWeight:500, marginTop:'4px' },
  sectionTitle: { fontSize:'17px', fontWeight:700, color:'#f1f5f9', fontFamily:'Inter,sans-serif' },
}

export default function AdminDashboard() {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    API.get('/api/admin/dashboard')
      .then(r => { setData(r.data); setError(null) })
      .catch(err => setError(err.response?.data?.detail || 'Failed to load dashboard'))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return (
    <div style={S.page}>
      <Sidebar />
      <main style={{ ...S.main, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <div style={{ textAlign:'center' }}>
          <Loader2 size={40} style={{ color:'#6366f1', margin:'0 auto 12px', display:'block' }} className="animate-spin" />
          <p style={{ color:'#64748b', fontSize:'14px' }}>Loading dashboard...</p>
        </div>
      </main>
    </div>
  )

  if (error) return (
    <div style={S.page}>
      <Sidebar />
      <main style={{ ...S.main, display:'flex', alignItems:'center', justifyContent:'center' }}>
        <div style={{ background:'rgba(239,68,68,0.06)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:'16px', padding:'40px', maxWidth:'380px', textAlign:'center' }}>
          <AlertCircle size={40} style={{ color:'#f87171', margin:'0 auto 12px', display:'block' }} />
          <p style={{ color:'#f1f5f9', fontSize:'18px', fontWeight:700, marginBottom:'8px' }}>Error Loading Dashboard</p>
          <p style={{ color:'#94a3b8', fontSize:'14px', marginBottom:'20px' }}>{error}</p>
          <button onClick={() => window.location.reload()} className="btn-primary" style={{ padding:'10px 24px', fontSize:'14px' }}>Retry</button>
        </div>
      </main>
    </div>
  )

  const { stats = {}, recent_projects = [] } = data || {}
  const total = stats.total_projects || 0
  const completionRate = total > 0 ? Math.round(((stats.completed || 0) / total) * 100) : 0

  const statCards = [
    { label:'Total Projects',  value: stats.total_projects ?? 0, icon: FolderKanban, accent:'#6366f1', bg:'rgba(99,102,241,0.12)',  sub:'All time' },
    { label:'Pending Review',  value: stats.pending       ?? 0, icon: Clock,         accent:'#f59e0b', bg:'rgba(245,158,11,0.12)',  sub:'Needs action' },
    { label:'Accepted',        value: stats.accepted      ?? 0, icon: CheckCircle2,  accent:'#10b981', bg:'rgba(16,185,129,0.12)',  sub:'Awaiting payment' },
    { label:'In Progress',     value: stats.in_progress   ?? 0, icon: RefreshCw,     accent:'#3b82f6', bg:'rgba(59,130,246,0.12)',  sub:'Active work' },
    { label:'Completed',       value: stats.completed     ?? 0, icon: Trophy,        accent:'#8b5cf6', bg:'rgba(139,92,246,0.12)',  sub:`${completionRate}% rate` },
    { label:'Total Clients',   value: stats.total_users   ?? 0, icon: Users,         accent:'#ec4899', bg:'rgba(236,72,153,0.12)',  sub:'Registered' },
  ]

  const quickActions = [
    { to:'/admin/projects', label:'Manage Projects',  icon:Briefcase, desc:'Review, accept, reject & track all projects',       accent:'#6366f1', bg:'rgba(99,102,241,0.07)',  border:'rgba(99,102,241,0.18)',  count: stats.pending      ?? 0, countLabel:'pending' },
    { to:'/admin/users',    label:'Manage Clients',   icon:Users,     desc:'View and manage all registered client accounts',    accent:'#10b981', bg:'rgba(16,185,129,0.07)',  border:'rgba(16,185,129,0.18)',  count: stats.total_users  ?? 0, countLabel:'clients' },
    { to:'/admin/manage',   label:'Admin Accounts',   icon:Shield,    desc:'Create and manage administrator users',             accent:'#8b5cf6', bg:'rgba(139,92,246,0.07)',  border:'rgba(139,92,246,0.18)',  count: 2,                       countLabel:'admins' },
  ]

  return (
    <div style={S.page}>
      <Sidebar />
      <main style={S.main}>
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.4 }}>

          {/* ── Header ── */}
          <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', flexWrap:'wrap', gap:'16px', marginBottom:'32px' }}>
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:'12px', marginBottom:'6px' }}>
                <h1 className="gradient-text" style={{ fontSize:'32px', fontWeight:800, fontFamily:'Inter,sans-serif', lineHeight:1.1 }}>
                  Admin Dashboard
                </h1>
                <span style={{ display:'flex', alignItems:'center', gap:'6px', padding:'3px 10px', borderRadius:'999px', background:'rgba(16,185,129,0.1)', border:'1px solid rgba(16,185,129,0.25)', fontSize:'11px', color:'#10b981', fontWeight:600 }}>
                  <span style={{ width:'6px', height:'6px', borderRadius:'50%', background:'#10b981', display:'inline-block' }} className="animate-pulse" />
                  Live
                </span>
              </div>
              <p style={{ color:'#64748b', fontSize:'13px', display:'flex', alignItems:'center', gap:'6px' }}>
                <Activity size={13} style={{ color:'#475569' }} />
                Complete overview of all projects and clients
              </p>
            </div>

            <div style={{ display:'flex', alignItems:'center', gap:'18px', padding:'10px 18px', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'12px' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'7px' }}>
                <Target size={14} style={{ color:'#6366f1' }} />
                <span style={{ color:'#64748b', fontSize:'12px' }}>Completion</span>
                <span style={{ color:'#f1f5f9', fontWeight:700, fontSize:'14px', fontFamily:'Inter,sans-serif' }}>{completionRate}%</span>
              </div>
              <div style={{ width:'1px', height:'16px', background:'rgba(255,255,255,0.08)' }} />
              <div style={{ display:'flex', alignItems:'center', gap:'7px' }}>
                <Zap size={14} style={{ color:'#f59e0b' }} />
                <span style={{ color:'#64748b', fontSize:'12px' }}>Active</span>
                <span style={{ color:'#f1f5f9', fontWeight:700, fontSize:'14px', fontFamily:'Inter,sans-serif' }}>{stats.in_progress ?? 0}</span>
              </div>
            </div>
          </div>

          {/* ── Stat Cards ── */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'16px', marginBottom:'24px' }}>
            {statCards.map((s, i) => {
              const Icon = s.icon
              return (
                <motion.div
                  key={s.label}
                  initial={{ opacity:0, y:16 }}
                  animate={{ opacity:1, y:0 }}
                  transition={{ delay: i * 0.06 }}
                  whileHover={{ y:-4 }}
                  style={{ ...S.card, cursor:'default' }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = s.accent + '44'; e.currentTarget.style.boxShadow = `0 12px 40px ${s.accent}18` }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.boxShadow = 'none' }}
                >
                  {/* top accent bar */}
                  <div style={{ position:'absolute', top:0, left:0, right:0, height:'2px', background:`linear-gradient(90deg,${s.accent},transparent)`, borderRadius:'16px 16px 0 0' }} />

                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', marginBottom:'18px' }}>
                    <div style={{ width:'44px', height:'44px', borderRadius:'12px', background:s.bg, display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <Icon size={20} style={{ color:s.accent }} strokeWidth={2.5} />
                    </div>
                    <span style={{ fontSize:'11px', color:'#475569', display:'flex', alignItems:'center', gap:'3px' }}>
                      <TrendingUp size={10} style={{ color:'#475569' }} />
                      {s.sub}
                    </span>
                  </div>

                  <div style={S.num}>{s.value}</div>
                  <div style={S.label}>{s.label}</div>
                </motion.div>
              )
            })}
          </div>

          {/* ── Quick Actions ── */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:'16px', marginBottom:'24px' }}>
            {quickActions.map((a) => {
              const Icon = a.icon
              return (
                <Link
                  key={a.to}
                  to={a.to}
                  style={{ display:'block', background:a.bg, border:`1px solid ${a.border}`, borderRadius:'16px', padding:'22px', textDecoration:'none', transition:'all 0.22s ease' }}
                  onMouseEnter={e => { e.currentTarget.style.transform='translateY(-4px)'; e.currentTarget.style.boxShadow=`0 14px 36px ${a.accent}22`; e.currentTarget.style.borderColor=a.accent+'55' }}
                  onMouseLeave={e => { e.currentTarget.style.transform='translateY(0)'; e.currentTarget.style.boxShadow='none'; e.currentTarget.style.borderColor=a.border }}
                >
                  <div style={{ display:'flex', alignItems:'flex-start', gap:'14px' }}>
                    <div style={{ width:'48px', height:'48px', borderRadius:'12px', background:`${a.accent}22`, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <Icon size={22} style={{ color:a.accent }} strokeWidth={2} />
                    </div>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'4px' }}>
                        <span style={{ color:'#f1f5f9', fontSize:'14px', fontWeight:700 }}>{a.label}</span>
                        <ArrowRight size={15} style={{ color:a.accent, flexShrink:0 }} />
                      </div>
                      <p style={{ color:'#64748b', fontSize:'12px', lineHeight:1.5, marginBottom:'12px' }}>{a.desc}</p>
                      <div style={{ display:'flex', alignItems:'baseline', gap:'5px' }}>
                        <span style={{ fontSize:'26px', fontWeight:800, color:a.accent, fontFamily:'Inter,sans-serif', lineHeight:1 }}>{a.count}</span>
                        <span style={{ fontSize:'12px', color:'#475569' }}>{a.countLabel}</span>
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>

          {/* ── Recent Projects ── */}
          <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'16px', overflow:'hidden' }}>
            {/* header */}
            <div style={{ padding:'18px 24px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'space-between', background:'rgba(99,102,241,0.04)' }}>
              <div style={{ display:'flex', alignItems:'center', gap:'12px' }}>
                <div style={{ width:'38px', height:'38px', borderRadius:'10px', background:'rgba(99,102,241,0.15)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                  <FolderKanban size={18} style={{ color:'#818cf8' }} />
                </div>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:'8px' }}>
                    <span style={S.sectionTitle}>Recent Projects</span>
                    {recent_projects.length > 0 && (
                      <span style={{ fontSize:'11px', padding:'2px 8px', borderRadius:'999px', background:'rgba(99,102,241,0.2)', color:'#818cf8', border:'1px solid rgba(99,102,241,0.3)', fontWeight:600 }}>
                        {recent_projects.length}
                      </span>
                    )}
                  </div>
                  <p style={{ color:'#475569', fontSize:'12px', marginTop:'2px' }}>Latest submissions from clients</p>
                </div>
              </div>
              <Link
                to="/admin/projects"
                style={{ display:'flex', alignItems:'center', gap:'6px', padding:'7px 14px', borderRadius:'10px', background:'rgba(99,102,241,0.1)', border:'1px solid rgba(99,102,241,0.22)', color:'#818cf8', textDecoration:'none', fontSize:'13px', fontWeight:600, transition:'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.background='rgba(99,102,241,0.2)' }}
                onMouseLeave={e => { e.currentTarget.style.background='rgba(99,102,241,0.1)' }}
              >
                <Eye size={14} /> View all <ArrowRight size={13} />
              </Link>
            </div>

            {/* empty */}
            {recent_projects.length === 0 ? (
              <div style={{ padding:'64px 24px', textAlign:'center' }}>
                <div style={{ width:'72px', height:'72px', borderRadius:'18px', background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
                  <FolderKanban size={32} style={{ color:'#334155' }} />
                </div>
                <p style={{ color:'#94a3b8', fontSize:'15px', fontWeight:600, marginBottom:'6px' }}>No projects yet</p>
                <p style={{ color:'#475569', fontSize:'13px', maxWidth:'340px', margin:'0 auto', lineHeight:1.6 }}>
                  Projects will appear here once clients start submitting their requests.
                </p>
              </div>
            ) : (
              recent_projects.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity:0, x:-12 }}
                  animate={{ opacity:1, x:0 }}
                  transition={{ delay: i * 0.05 }}
                  style={{ padding:'18px 24px', borderBottom: i < recent_projects.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', transition:'background 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background='transparent'}
                >
                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'16px', flexWrap:'wrap' }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap', marginBottom:'6px' }}>
                        <Link
                          to="/admin/projects"
                          style={{ color:'#e2e8f0', fontSize:'14px', fontWeight:600, textDecoration:'none', transition:'color 0.2s' }}
                          onMouseEnter={e => e.currentTarget.style.color='#818cf8'}
                          onMouseLeave={e => e.currentTarget.style.color='#e2e8f0'}
                        >
                          {p.title}
                        </Link>
                        <StatusBadge status={p.status} />
                      </div>
                      {p.description && (
                        <p style={{ color:'#64748b', fontSize:'12px', marginBottom:'8px', overflow:'hidden', display:'-webkit-box', WebkitLineClamp:1, WebkitBoxOrient:'vertical' }}>
                          {p.description}
                        </p>
                      )}
                      <div style={{ display:'flex', flexWrap:'wrap', gap:'14px' }}>
                        {[
                          { icon: User,     val: p.client_name },
                          { icon: Tag,      val: p.category },
                          { icon: Calendar, val: formatDate(p.created_at) },
                        ].map(({ icon: Icon, val }) => (
                          <span key={val} style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'12px', color:'#475569' }}>
                            <Icon size={11} style={{ color:'#334155' }} />
                            {val}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div style={{ display:'flex', flexDirection:'column', alignItems:'flex-end', gap:'6px', flexShrink:0 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:'5px', padding:'5px 12px', borderRadius:'8px', background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.15)' }}>
                        <DollarSign size={12} style={{ color:'#10b981' }} />
                        <span style={{ color:'#d1fae5', fontSize:'13px', fontWeight:600 }}>
                          {formatAmount(p.budget_min)}–{formatAmount(p.budget_max)}
                        </span>
                      </div>
                      <Link
                        to="/admin/projects"
                        style={{ display:'flex', alignItems:'center', gap:'3px', fontSize:'12px', color:'#6366f1', textDecoration:'none' }}
                        onMouseEnter={e => e.currentTarget.style.color='#818cf8'}
                        onMouseLeave={e => e.currentTarget.style.color='#6366f1'}
                      >
                        View details <ArrowRight size={10} />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))
            )}
          </div>

        </motion.div>
      </main>
    </div>
  )
}
