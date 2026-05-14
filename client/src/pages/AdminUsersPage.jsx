import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import Sidebar from '../components/Sidebar'
import { formatDate } from '../components/StatusBadge'
import API from '../api/axios'
import { Users, Mail, Phone, Calendar, CheckCircle2, XCircle, Loader2, UserX, Search } from 'lucide-react'

export default function AdminUsersPage() {
  const [users, setUsers] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const load = () => {
    setLoading(true)
    API.get('/api/admin/users').then(r => {
      setUsers(r.data.users); setTotal(r.data.total)
    }).finally(() => setLoading(false))
  }
  useEffect(() => { load() }, [])

  const toggleActive = async (uid, name) => {
    try {
      const { data } = await API.put(`/api/admin/users/${uid}/toggle-active`)
      toast.success(`${name} ${data.is_active ? 'activated' : 'deactivated'}`)
      load()
    } catch { toast.error('Failed to update user') }
  }

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase()) ||
    u.phone?.includes(search)
  )

  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#060818' }}>
      <Sidebar />
      <main style={{ flex:1, padding:'36px 40px', overflowY:'auto' }}>
        <motion.div initial={{ opacity:0, y:16 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.35 }}>

          {/* Header */}
          <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:'28px', flexWrap:'wrap', gap:'14px' }}>
            <div>
              <h1 className="gradient-text" style={{ fontSize:'28px', fontWeight:800, fontFamily:'Inter,sans-serif', lineHeight:1.1 }}>
                Client Users
              </h1>
              <p style={{ color:'#64748b', fontSize:'13px', marginTop:'4px' }}>{total} registered clients</p>
            </div>
            {/* Search */}
            <div style={{ position:'relative' }}>
              <Search size={14} style={{ position:'absolute', left:'12px', top:'50%', transform:'translateY(-50%)', color:'#475569' }} />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search name, email, phone..."
                className="input-field"
                style={{ paddingLeft:'36px', width:'260px', fontSize:'13px' }}
              />
            </div>
          </div>

          {/* Table */}
          <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.07)', borderRadius:'16px', overflow:'hidden' }}>
            {/* Column headers */}
            <div style={{ padding:'12px 20px', borderBottom:'1px solid rgba(255,255,255,0.06)', background:'rgba(255,255,255,0.02)', display:'grid', gridTemplateColumns:'2fr 2fr 1.2fr 1fr 0.8fr', gap:'12px' }}>
              {['Client', 'Contact', 'Joined', 'Projects', 'Status'].map(h => (
                <span key={h} style={{ fontSize:'11px', color:'#475569', fontWeight:600, textTransform:'uppercase', letterSpacing:'0.05em' }}>{h}</span>
              ))}
            </div>

            {loading ? (
              <div style={{ padding:'56px', textAlign:'center' }}>
                <Loader2 size={32} style={{ color:'#6366f1', margin:'0 auto 10px', display:'block' }} className="animate-spin" />
                <p style={{ color:'#64748b', fontSize:'13px' }}>Loading users...</p>
              </div>
            ) : filtered.length === 0 ? (
              <div style={{ padding:'56px', textAlign:'center' }}>
                <UserX size={36} style={{ color:'#334155', margin:'0 auto 12px', display:'block' }} />
                <p style={{ color:'#64748b', fontSize:'14px' }}>
                  {search ? 'No users match your search' : 'No clients registered yet'}
                </p>
              </div>
            ) : (
              filtered.map((u, i) => (
                <motion.div
                  key={u.id}
                  initial={{ opacity:0 }}
                  animate={{ opacity:1 }}
                  transition={{ delay: i * 0.03 }}
                  style={{ padding:'14px 20px', borderBottom: i < filtered.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none', display:'grid', gridTemplateColumns:'2fr 2fr 1.2fr 1fr 0.8fr', gap:'12px', alignItems:'center', transition:'background 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.background='rgba(255,255,255,0.02)'}
                  onMouseLeave={e => e.currentTarget.style.background='transparent'}
                >
                  {/* Client */}
                  <div style={{ display:'flex', alignItems:'center', gap:'10px' }}>
                    <div style={{ width:'38px', height:'38px', borderRadius:'50%', background:'linear-gradient(135deg,#6366f1,#8b5cf6)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'15px', flexShrink:0 }}>
                      {u.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                    <div style={{ minWidth:0 }}>
                      <p style={{ color:'#e2e8f0', fontSize:'13px', fontWeight:600, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{u.name}</p>
                      <p style={{ color:'#475569', fontSize:'11px', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', display:'flex', alignItems:'center', gap:'3px' }}>
                        <Mail size={10} />{u.email}
                      </p>
                    </div>
                  </div>

                  {/* Contact */}
                  <div>
                    {u.phone ? (
                      <span style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'12px', color:'#64748b' }}>
                        <Phone size={11} style={{ color:'#334155' }} />{u.phone}
                      </span>
                    ) : (
                      <span style={{ fontSize:'12px', color:'#334155' }}>—</span>
                    )}
                  </div>

                  {/* Joined */}
                  <div style={{ display:'flex', alignItems:'center', gap:'5px', fontSize:'12px', color:'#64748b' }}>
                    <Calendar size={11} style={{ color:'#334155' }} />
                    {formatDate(u.created_at)}
                  </div>

                  {/* Projects */}
                  <div style={{ fontSize:'12px', color:'#64748b' }}>
                    {u.project_count || 0} project{u.project_count !== 1 ? 's' : ''}
                  </div>

                  {/* Status toggle */}
                  <div>
                    <button
                      onClick={() => toggleActive(u.id, u.name)}
                      style={{
                        display:'flex', alignItems:'center', gap:'5px',
                        padding:'5px 12px', borderRadius:'999px', fontSize:'11px', fontWeight:600,
                        cursor:'pointer', transition:'all 0.2s',
                        background: u.is_active ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                        border: u.is_active ? '1px solid rgba(16,185,129,0.25)' : '1px solid rgba(239,68,68,0.25)',
                        color: u.is_active ? '#10b981' : '#f87171',
                      }}
                      onMouseEnter={e => { e.currentTarget.style.opacity='0.8' }}
                      onMouseLeave={e => { e.currentTarget.style.opacity='1' }}
                    >
                      {u.is_active
                        ? <><CheckCircle2 size={11} /> Active</>
                        : <><XCircle size={11} /> Inactive</>
                      }
                    </button>
                  </div>
                </motion.div>
              ))
            )}
          </div>

          {/* Info */}
          {!loading && filtered.length > 0 && (
            <div style={{ marginTop:'16px', background:'rgba(99,102,241,0.05)', border:'1px solid rgba(99,102,241,0.15)', borderRadius:'12px', padding:'14px 18px', display:'flex', alignItems:'flex-start', gap:'10px' }}>
              <Users size={14} style={{ color:'#818cf8', marginTop:'1px', flexShrink:0 }} />
              <p style={{ color:'#64748b', fontSize:'12px', lineHeight:1.6 }}>
                Inactive users cannot log in or submit new projects. Click the status badge to toggle.
              </p>
            </div>
          )}

        </motion.div>
      </main>
    </div>
  )
}
