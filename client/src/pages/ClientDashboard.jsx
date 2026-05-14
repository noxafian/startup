import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import Sidebar from '../components/Sidebar'
import { StatusBadge, formatDate, formatAmount } from '../components/StatusBadge'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'
import {
  FolderOpen, Clock, RefreshCw, CheckCircle2, Plus,
  ArrowRight, AlertTriangle, XCircle, Calendar, DollarSign,
  Tag, Inbox, Loader2,
} from 'lucide-react'

function SkeletonCard() {
  return (
    <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'14px', padding:'20px' }}>
      <div className="skeleton" style={{ width:'40px', height:'40px', borderRadius:'10px', marginBottom:'14px' }} />
      <div className="skeleton" style={{ width:'48px', height:'32px', borderRadius:'6px', marginBottom:'8px' }} />
      <div className="skeleton" style={{ width:'90px', height:'12px', borderRadius:'4px' }} />
    </div>
  )
}

function SkeletonRow() {
  return (
    <div style={{ padding:'18px 24px', borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
      <div style={{ display:'flex', justifyContent:'space-between', gap:'16px' }}>
        <div style={{ flex:1 }}>
          <div style={{ display:'flex', gap:'10px', marginBottom:'8px' }}>
            <div className="skeleton" style={{ width:'180px', height:'16px', borderRadius:'4px' }} />
            <div className="skeleton" style={{ width:'70px', height:'20px', borderRadius:'999px' }} />
          </div>
          <div className="skeleton" style={{ width:'280px', height:'12px', borderRadius:'4px', marginBottom:'8px' }} />
          <div style={{ display:'flex', gap:'12px' }}>
            <div className="skeleton" style={{ width:'70px', height:'11px', borderRadius:'4px' }} />
            <div className="skeleton" style={{ width:'100px', height:'11px', borderRadius:'4px' }} />
          </div>
        </div>
        <div className="skeleton" style={{ width:'72px', height:'32px', borderRadius:'8px' }} />
      </div>
    </div>
  )
}

const FILTERS = [
  { key:'all',        label:'All' },
  { key:'pending',    label:'Pending' },
  { key:'accepted',   label:'Accepted' },
  { key:'in_progress',label:'In Progress' },
  { key:'delivered',  label:'Delivered' },
  { key:'rejected',   label:'Rejected' },
]

export default function ClientDashboard() {
  const { user } = useAuth()
  const [projects, setProjects] = useState([])
  const [stats, setStats] = useState({})
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    Promise.all([
      API.get('/api/projects/my-projects'),
      API.get('/api/users/dashboard'),
    ]).then(([pRes, sRes]) => {
      setProjects(pRes.data)
      setStats(sRes.data.stats || {})
    }).finally(() => setLoading(false))
  }, [])

  const filtered = filter === 'all' ? projects : projects.filter(p => p.status === filter)

  const statCards = [
    { label:'Total Projects', value: stats.total_projects ?? 0, icon: FolderOpen,   accent:'#6366f1', bg:'rgba(99,102,241,0.1)' },
    { label:'Pending Review', value: stats.pending       ?? 0, icon: Clock,         accent:'#f59e0b', bg:'rgba(245,158,11,0.1)' },
    { label:'In Progress',    value: stats.in_progress   ?? 0, icon: RefreshCw,     accent:'#3b82f6', bg:'rgba(59,130,246,0.1)' },
    { label:'Completed',      value: stats.completed     ?? 0, icon: CheckCircle2,  accent:'#10b981', bg:'rgba(16,185,129,0.1)' },
  ]

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#060818' }}>
      <Sidebar />
      <main style={{ flex:1, padding:'36px 40px', overflowY:'auto' }}>
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.35 }}>

          {/* Header */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'28px', flexWrap:'wrap', gap:'12px' }}>
            <div>
              <h1 className="gradient-text" style={{ fontSize:'30px', fontWeight:800, fontFamily:'Inter,sans-serif', lineHeight:1.1 }}>
                My Dashboard
              </h1>
              <p style={{ color:'#64748b', fontSize:'13px', marginTop:'4px' }}>
                Welcome back, <span style={{ color:'#e2e8f0', fontWeight:600 }}>{user?.name}</span>
              </p>
            </div>
            <Link to="/submit-project" className="btn-primary" style={{ display:'flex', alignItems:'center', gap:'7px', padding:'10px 20px', fontSize:'13px' }}>
              <Plus size={15} style={{ position:'relative', zIndex:1 }} />
              <span style={{ position:'relative', zIndex:1 }}>New Project</span>
            </Link>
          </div>

          {/* Stat Cards */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:'14px', marginBottom:'24px' }}>
            {loading
              ? Array(4).fill(0).map((_, i) => <SkeletonCard key={i} />)
              : statCards.map(s => {
                  const Icon = s.icon
                  return (
                    <motion.div
                      key={s.label}
                      whileHover={{ y:-3 }}
                      style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'14px', padding:'20px', transition:'all 0.2s', cursor:'default' }}
                      onMouseEnter={e => { e.currentTarget.style.borderColor=s.accent+'44'; e.currentTarget.style.boxShadow=`0 8px 28px ${s.accent}18` }}
                      onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.07)'; e.currentTarget.style.boxShadow='none' }}
                    >
                      <div style={{ width:'40px', height:'40px', borderRadius:'10px', background:s.bg, display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'14px' }}>
                        <Icon size={18} style={{ color:s.accent }} strokeWidth={2.5} />
                      </div>
                      <div style={{ fontSize:'34px', fontWeight:800, color:'#f1f5f9', lineHeight:1, fontFamily:'Inter,sans-serif', letterSpacing:'-0.5px' }}>
                        {s.value}
                      </div>
                      <div style={{ fontSize:'12px', color:'#64748b', marginTop:'4px', fontWeight:500 }}>{s.label}</div>
                    </motion.div>
                  )
                })
            }
          </div>

          {/* Projects Table */}
          <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'16px', overflow:'hidden' }}>
            {/* Table header */}
            <div style={{ padding:'16px 24px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:'12px' }}>
              <div>
                <span style={{ color:'#f1f5f9', fontSize:'15px', fontWeight:700 }}>My Projects</span>
                {!loading && (
                  <span style={{ color:'#475569', fontSize:'12px', marginLeft:'8px' }}>
                    {filtered.length} {filter === 'all' ? 'total' : filter.replace('_',' ')}
                  </span>
                )}
              </div>
              <div style={{ display:'flex', gap:'6px', flexWrap:'wrap' }}>
                {FILTERS.map(opt => (
                  <button
                    key={opt.key}
                    onClick={() => setFilter(opt.key)}
                    style={{
                      padding:'5px 12px',
                      borderRadius:'999px',
                      fontSize:'12px',
                      fontWeight:500,
                      cursor:'pointer',
                      transition:'all 0.18s',
                      border: filter === opt.key ? '1px solid rgba(99,102,241,0.5)' : '1px solid rgba(255,255,255,0.08)',
                      background: filter === opt.key ? 'rgba(99,102,241,0.15)' : 'transparent',
                      color: filter === opt.key ? '#818cf8' : '#64748b',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Content */}
            {loading ? (
              Array(3).fill(0).map((_, i) => <SkeletonRow key={i} />)
            ) : filtered.length === 0 ? (
              <div style={{ padding:'64px 24px', textAlign:'center' }}>
                <div style={{ width:'64px', height:'64px', borderRadius:'16px', background:'rgba(99,102,241,0.08)', border:'1px solid rgba(99,102,241,0.15)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 16px' }}>
                  <Inbox size={26} style={{ color:'#6366f1' }} />
                </div>
                <p style={{ color:'#94a3b8', fontSize:'15px', fontWeight:600, marginBottom:'6px' }}>
                  {filter === 'all' ? 'No projects yet' : `No ${filter.replace('_',' ')} projects`}
                </p>
                <p style={{ color:'#475569', fontSize:'13px', marginBottom:'20px' }}>
                  {filter === 'all' ? 'Submit your first project to get started.' : 'Try a different filter.'}
                </p>
                {filter === 'all' && (
                  <Link to="/submit-project" className="btn-primary" style={{ display:'inline-flex', alignItems:'center', gap:'7px', padding:'10px 22px', fontSize:'13px' }}>
                    <Plus size={14} style={{ position:'relative', zIndex:1 }} />
                    <span style={{ position:'relative', zIndex:1 }}>Submit Your First Project</span>
                  </Link>
                )}
              </div>
            ) : (
              filtered.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity:0 }}
                  animate={{ opacity:1 }}
                  transition={{ delay: i * 0.04 }}
                  style={{ padding:'18px 24px', borderBottom: i < filtered.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', transition:'background 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background='transparent'}
                >
                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:'12px', flexWrap:'wrap' }}>
                    <div style={{ flex:1, minWidth:0 }}>
                      {/* Title + badge */}
                      <div style={{ display:'flex', alignItems:'center', gap:'10px', flexWrap:'wrap', marginBottom:'6px' }}>
                        <Link
                          to={`/project/${p.id}`}
                          style={{ color:'#e2e8f0', fontSize:'14px', fontWeight:600, textDecoration:'none', transition:'color 0.2s' }}
                          onMouseEnter={e => e.currentTarget.style.color='#818cf8'}
                          onMouseLeave={e => e.currentTarget.style.color='#e2e8f0'}
                        >
                          {p.title}
                        </Link>
                        <StatusBadge status={p.status} />
                      </div>

                      {/* Description */}
                      <p style={{ color:'#64748b', fontSize:'12px', marginBottom:'8px', overflow:'hidden', display:'-webkit-box', WebkitLineClamp:1, WebkitBoxOrient:'vertical' }}>
                        {p.description}
                      </p>

                      {/* Meta */}
                      <div style={{ display:'flex', flexWrap:'wrap', gap:'14px' }}>
                        {[
                          { icon: Tag,      val: p.category },
                          { icon: DollarSign, val: `${formatAmount(p.budget_min)} – ${formatAmount(p.budget_max)}` },
                          { icon: Calendar, val: `Submitted ${formatDate(p.created_at)}` },
                          ...(p.deadline ? [{ icon: Clock, val: `Due ${formatDate(p.deadline)}` }] : []),
                        ].map(({ icon: Icon, val }) => (
                          <span key={val} style={{ display:'flex', alignItems:'center', gap:'4px', fontSize:'11px', color:'#475569' }}>
                            <Icon size={10} style={{ color:'#334155' }} />
                            {val}
                          </span>
                        ))}
                      </div>

                      {/* Progress bar */}
                      {p.status === 'in_progress' && (
                        <div style={{ marginTop:'10px', maxWidth:'260px' }}>
                          <div style={{ display:'flex', justifyContent:'space-between', fontSize:'11px', marginBottom:'5px' }}>
                            <span style={{ color:'#64748b' }}>Progress</span>
                            <span style={{ color:'#6366f1', fontWeight:600 }}>{p.progress_percentage}%</span>
                          </div>
                          <div className="progress-bar">
                            <div className="progress-fill" style={{ width:`${p.progress_percentage}%` }} />
                          </div>
                        </div>
                      )}

                      {/* Rejection reason */}
                      {p.status === 'rejected' && p.rejection_reason && (
                        <div style={{ marginTop:'10px', display:'flex', alignItems:'flex-start', gap:'8px', background:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:'10px', padding:'10px 12px' }}>
                          <XCircle size={13} style={{ color:'#f87171', marginTop:'1px', flexShrink:0 }} />
                          <p style={{ fontSize:'12px', color:'#f87171', lineHeight:1.5 }}>
                            <strong>Reason: </strong>{p.rejection_reason}
                          </p>
                        </div>
                      )}

                      {/* Payment notice */}
                      {p.status === 'accepted' && !p.advance_paid && (
                        <div style={{ marginTop:'10px', display:'flex', alignItems:'flex-start', gap:'8px', background:'rgba(245,158,11,0.07)', border:'1px solid rgba(245,158,11,0.2)', borderRadius:'10px', padding:'10px 12px' }}>
                          <AlertTriangle size={13} style={{ color:'#f59e0b', marginTop:'1px', flexShrink:0 }} />
                          <p style={{ fontSize:'12px', color:'#fbbf24', lineHeight:1.5 }}>
                            Advance payment pending.{p.advance_amount && <strong> Amount: {formatAmount(p.advance_amount)}</strong>}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* View button */}
                    <Link
                      to={`/project/${p.id}`}
                      style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'12px', color:'#6366f1', border:'1px solid rgba(99,102,241,0.25)', padding:'7px 14px', borderRadius:'9px', textDecoration:'none', flexShrink:0, transition:'all 0.2s', fontWeight:600 }}
                      onMouseEnter={e => { e.currentTarget.style.background='rgba(99,102,241,0.1)'; e.currentTarget.style.borderColor='rgba(99,102,241,0.5)' }}
                      onMouseLeave={e => { e.currentTarget.style.background='transparent'; e.currentTarget.style.borderColor='rgba(99,102,241,0.25)' }}
                    >
                      View <ArrowRight size={12} />
                    </Link>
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
