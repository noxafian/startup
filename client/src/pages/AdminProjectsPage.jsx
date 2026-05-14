import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import Sidebar from '../components/Sidebar'
import { StatusBadge, formatDate, formatAmount } from '../components/StatusBadge'
import API from '../api/axios'
import {
  CheckCircle2, XCircle, Edit3, AlertTriangle, IndianRupee,
  Clock, User, Tag, Calendar, X, Banknote,
} from 'lucide-react'

// all the statuses we can filter by
const STATUS_FILTERS = ['all', 'pending', 'reviewing', 'accepted', 'rejected', 'in_progress', 'delivered', 'completed', 'cancelled']

// ── Review Modal (accept / reject) ────────────────────────────────────────────
function ReviewModal({ project, onClose, onRefresh }) {
  const [action, setAction] = useState('accept')
  const [adminNotes, setAdminNotes] = useState('')
  const [rejectionReason, setRejectionReason] = useState('')
  const [totalAmount, setTotalAmount] = useState('')
  const [deadlineDays, setDeadlineDays] = useState(3)
  const [loading, setLoading] = useState(false)

  const advanceAmount = totalAmount ? (parseFloat(totalAmount) * 0.5).toFixed(0) : null

  const submit = async () => {
    if (action === 'accept' && !totalAmount) {
      toast.error('Please set the total project amount')
      return
    }
    if (action === 'reject' && !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason')
      return
    }
    setLoading(true)
    try {
      await API.post(`/api/projects/${project.id}/review`, {
        action,
        admin_notes: adminNotes,
        rejection_reason: rejectionReason,
        total_amount: totalAmount ? parseFloat(totalAmount) : null,
        advance_deadline_days: deadlineDays,
      })
      toast.success(`Project ${action === 'accept' ? 'accepted' : 'rejected'}!`)
      onRefresh()
      onClose()
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass rounded-2xl p-6 w-full max-w-lg border border-white/10 shadow-2xl"
      >
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-100">Review Project</h2>
            <p className="text-slate-400 text-sm mt-0.5 truncate max-w-xs">{project.title}</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors p-1">
            <X size={18} />
          </button>
        </div>

        {/* Client budget hint */}
        <div className="bg-dark-800 rounded-xl px-4 py-3 mb-5 border border-white/5 text-sm">
          <span className="text-slate-500">Client's budget: </span>
          <span className="text-slate-200 font-semibold">
            {formatAmount(project.budget_min)} – {formatAmount(project.budget_max)}
          </span>
          <span className="text-slate-500 ml-3">by </span>
          <span className="text-slate-300">{project.client_name}</span>
        </div>

        {/* Accept / Reject toggle */}
        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setAction('accept')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              action === 'accept'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'glass text-slate-400 border border-white/5 hover:border-white/10'
            }`}
          >
            <CheckCircle2 size={15} />
            Accept
          </button>
          <button
            onClick={() => setAction('reject')}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
              action === 'reject'
                ? 'bg-red-500/20 text-red-300 border border-red-500/40'
                : 'glass text-slate-400 border border-white/5 hover:border-white/10'
            }`}
          >
            <XCircle size={15} />
            Reject
          </button>
        </div>

        {action === 'accept' && (
          <div className="space-y-4 mb-4">
            {/* Total amount */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Total Project Amount (₹) *
              </label>
              <div className="relative">
                <IndianRupee size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500" />
                <input
                  type="number"
                  value={totalAmount}
                  onChange={e => setTotalAmount(e.target.value)}
                  className="input-field pl-9"
                  placeholder="e.g. 10000"
                  min="1"
                />
              </div>
              {advanceAmount && (
                <div className="mt-2 flex gap-4 text-xs">
                  <span className="text-amber-400">
                    Advance (50%): <strong>₹{Number(advanceAmount).toLocaleString('en-IN')}</strong>
                  </span>
                  <span className="text-slate-500">
                    Final (50%): <strong>₹{Number(advanceAmount).toLocaleString('en-IN')}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Advance deadline */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">
                Advance Payment Deadline
              </label>
              <div className="flex gap-2">
                {[2, 3, 4].map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDeadlineDays(d)}
                    className={`flex-1 py-2 rounded-xl text-sm font-medium transition-all ${
                      deadlineDays === d
                        ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                        : 'glass text-slate-400 border border-white/5 hover:border-white/10'
                    }`}
                  >
                    {d} days
                  </button>
                ))}
              </div>
              <p className="text-xs text-slate-500 mt-1.5">
                Client must pay advance within {deadlineDays} days or project will be cancelled.
              </p>
            </div>
          </div>
        )}

        {action === 'reject' && (
          <div className="mb-4">
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Rejection Reason *</label>
            <input
              value={rejectionReason}
              onChange={e => setRejectionReason(e.target.value)}
              className="input-field"
              placeholder="e.g. Budget too low for requested scope"
            />
          </div>
        )}

        <div className="mb-5">
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Note to Client (optional)</label>
          <textarea
            value={adminNotes}
            onChange={e => setAdminNotes(e.target.value)}
            rows={3}
            className="input-field resize-none"
            placeholder="Any additional notes for the client..."
          />
        </div>

        <div className="flex gap-3">
          <button
            onClick={submit}
            disabled={loading}
            className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all disabled:opacity-50 ${
              action === 'accept'
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                : 'bg-red-600 hover:bg-red-500 text-white'
            }`}
          >
            {loading ? 'Saving...' : `Confirm ${action === 'accept' ? 'Accept' : 'Reject'}`}
          </button>
          <button onClick={onClose} className="btn-secondary px-5 py-2.5 text-sm">Cancel</button>
        </div>
      </motion.div>
    </div>
  )
}

// ── Status / Progress Update Modal ────────────────────────────────────────────
function StatusModal({ project, onClose, onRefresh }) {
  const [form, setForm] = useState({
    status: project.status,
    progress_percentage: project.progress_percentage || 0,
    admin_notes: project.admin_notes || '',
    estimated_delivery: project.estimated_delivery || '',
    payment_notes: project.payment_notes || '',
    total_amount: project.total_amount || '',
    advance_amount: project.advance_amount || '',
    final_amount: project.final_amount || '',
  })
  const [loading, setLoading] = useState(false)

  const submit = async () => {
    setLoading(true)
    try {
      await API.put(`/api/projects/${project.id}/status`, {
        ...form,
        total_amount: form.total_amount ? parseFloat(form.total_amount) : null,
        advance_amount: form.advance_amount ? parseFloat(form.advance_amount) : null,
        final_amount: form.final_amount ? parseFloat(form.final_amount) : null,
        progress_percentage: parseInt(form.progress_percentage) || 0,
      })
      toast.success('Project updated!')
      onRefresh()
      onClose()
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Error')
    } finally {
      setLoading(false)
    }
  }

  const f = k => e => setForm({ ...form, [k]: e.target.value })

  return (
    <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ scale: 0.92, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="glass rounded-2xl p-6 w-full max-w-2xl border border-white/10 max-h-[90vh] overflow-y-auto shadow-2xl"
      >
        <div className="flex items-start justify-between mb-5">
          <div>
            <h2 className="font-display font-bold text-xl text-slate-100">Update Project</h2>
            <p className="text-slate-400 text-sm mt-0.5 truncate max-w-sm">{project.title}</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 transition-colors p-1">
            <X size={18} />
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Status</label>
            <select value={form.status} onChange={f('status')} className="input-field">
              {['pending', 'reviewing', 'accepted', 'rejected', 'in_progress', 'completed', 'delivered', 'cancelled'].map(s => (
                <option key={s} value={s}>{s.replace('_', ' ')}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Progress %</label>
            <input
              type="number" min="0" max="100"
              value={form.progress_percentage}
              onChange={f('progress_percentage')}
              className="input-field"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Total Amount (₹)</label>
            <input type="number" value={form.total_amount} onChange={f('total_amount')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Advance Amount (₹)</label>
            <input type="number" value={form.advance_amount} onChange={f('advance_amount')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Final Amount (₹)</label>
            <input type="number" value={form.final_amount} onChange={f('final_amount')} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Estimated Delivery</label>
            <input type="date" value={form.estimated_delivery} onChange={f('estimated_delivery')} className="input-field" />
          </div>
        </div>

        <div className="mb-4">
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Payment Notes</label>
          <input
            value={form.payment_notes}
            onChange={f('payment_notes')}
            className="input-field"
            placeholder="e.g. Advance received via UPI on May 10"
          />
        </div>
        <div className="mb-5">
          <label className="block text-sm font-medium text-slate-300 mb-1.5">Admin Notes (visible to client)</label>
          <textarea
            value={form.admin_notes}
            onChange={f('admin_notes')}
            rows={3}
            className="input-field resize-none"
            placeholder="Notes visible to client..."
          />
        </div>

        <div className="flex gap-3">
          <button onClick={submit} disabled={loading} className="btn-primary flex-1 py-2.5">
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
          <button onClick={onClose} className="btn-secondary px-5 py-2.5">Cancel</button>
        </div>
      </motion.div>
    </div>
  )
}

// ── Main page ──────────────────────────────────────────────────────────────────
export default function AdminProjectsPage() {
  const [projects, setProjects] = useState([])
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [reviewProject, setReviewProject] = useState(null)
  const [editProject, setEditProject] = useState(null)
  const [confirmingId, setConfirmingId] = useState(null)

  const load = () => {
    setLoading(true)
    const params = filter !== 'all' ? `?status=${filter}` : ''
    API.get(`/api/admin/projects${params}`)
      .then(r => {
        setProjects(r.data.projects)
        setTotal(r.data.total)
      })
      .finally(() => setLoading(false))
  }

  // reload whenever the filter changes
  useEffect(() => { load() }, [filter])

  const confirmAdvance = async (projectId) => {
    setConfirmingId(projectId)
    try {
      await API.post(`/api/projects/${projectId}/confirm-advance`)
      toast.success('Advance payment confirmed! Project started.')
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Error')
    } finally {
      setConfirmingId(null)
    }
  }

  const confirmFinal = async (projectId) => {
    setConfirmingId(projectId)
    try {
      await API.post(`/api/projects/${projectId}/confirm-final`)
      toast.success('Final payment confirmed! Project completed.')
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Error')
    } finally {
      setConfirmingId(null)
    }
  }

  const cancelProject = async (projectId) => {
    if (!window.confirm('Cancel this project? The client will be notified.')) return
    try {
      await API.post(`/api/projects/${projectId}/cancel`)
      toast.success('Project cancelled.')
      load()
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Error')
    }
  }

  // check if a project's advance payment deadline has passed
  const isOverdue = (p) =>
    p.status === 'accepted' && !p.advance_paid && p.advance_deadline &&
    new Date(p.advance_deadline) < new Date()

  return (
    <div className="flex min-h-screen bg-dark-900">
      <Sidebar />
      <AnimatePresence>
        {reviewProject && <ReviewModal project={reviewProject} onClose={() => setReviewProject(null)} onRefresh={load} />}
        {editProject && <StatusModal project={editProject} onClose={() => setEditProject(null)} onRefresh={load} />}
      </AnimatePresence>

      <main className="flex-1 p-6 lg:p-10 overflow-y-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="font-display text-3xl font-bold gradient-text">All Projects</h1>
              <p className="text-slate-400 mt-1">{total} total projects</p>
            </div>
          </div>

          {/* Filters */}
          <div className="flex gap-2 flex-wrap mb-6">
            {STATUS_FILTERS.map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                  filter === s
                    ? 'bg-indigo-500/20 text-indigo-300 border border-indigo-500/40'
                    : 'glass text-slate-500 hover:text-slate-300 border border-white/5'
                }`}
              >
                {s === 'all' ? 'All' : s.replace('_', ' ')}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="glass rounded-2xl p-5 border border-white/5">
                  <div className="skeleton h-5 w-64 mb-3" />
                  <div className="skeleton h-3 w-full mb-2" />
                  <div className="skeleton h-3 w-3/4" />
                </div>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="glass rounded-2xl p-16 text-center border border-white/5">
              <p className="text-4xl mb-3">📭</p>
              <p className="text-slate-400">No projects found for this filter.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {projects.map(p => {
                const overdue = isOverdue(p)
                return (
                  <motion.div
                    key={p.id}
                    layout
                    className={`glass rounded-2xl p-5 border transition-all ${
                      overdue
                        ? 'border-red-500/30 bg-red-500/5'
                        : 'border-white/5 hover:border-indigo-500/20'
                    }`}
                  >
                    {/* Overdue banner */}
                    {overdue && (
                      <div className="flex items-center gap-2 mb-4 text-xs text-red-400 bg-red-500/10 rounded-xl px-3 py-2 border border-red-500/20">
                        <AlertTriangle size={13} />
                        <span className="font-semibold">Advance payment overdue</span>
                        <span className="text-red-500">— deadline was {formatDate(p.advance_deadline)}</span>
                      </div>
                    )}

                    <div className="flex flex-col lg:flex-row gap-4">
                      <div className="flex-1 min-w-0">
                        {/* Title + status */}
                        <div className="flex items-center gap-3 flex-wrap mb-2">
                          <h3 className="font-semibold text-slate-100">{p.title}</h3>
                          <StatusBadge status={p.status} />
                        </div>

                        {/* Description */}
                        <p className="text-slate-400 text-sm mb-3 line-clamp-2">{p.description}</p>

                        {/* Meta */}
                        <div className="flex flex-wrap gap-4 text-xs text-slate-500">
                          <span className="flex items-center gap-1.5">
                            <User size={11} />
                            {p.client_name} · {p.client_email}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Tag size={11} />
                            {p.category}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <IndianRupee size={11} />
                            {formatAmount(p.budget_min)}–{formatAmount(p.budget_max)}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Calendar size={11} />
                            {formatDate(p.created_at)}
                          </span>
                          {p.deadline && (
                            <span className="flex items-center gap-1.5">
                              <Clock size={11} />
                              Due {formatDate(p.deadline)}
                            </span>
                          )}
                        </div>

                        {/* Progress */}
                        {p.status === 'in_progress' && (
                          <div className="mt-3 max-w-xs">
                            <div className="flex justify-between text-xs mb-1">
                              <span className="text-slate-500">Progress</span>
                              <span className="text-indigo-400">{p.progress_percentage}%</span>
                            </div>
                            <div className="progress-bar">
                              <div className="progress-fill" style={{ width: `${p.progress_percentage}%` }} />
                            </div>
                          </div>
                        )}

                        {/* Payment status row */}
                        {p.total_amount && (
                          <div className="flex flex-wrap gap-3 mt-3 text-xs">
                            <span className="flex items-center gap-1 text-slate-400">
                              <Banknote size={11} />
                              Total: <strong className="text-slate-200 ml-1">{formatAmount(p.total_amount)}</strong>
                            </span>
                            <span className={`flex items-center gap-1 ${p.advance_paid ? 'text-emerald-400' : 'text-amber-400'}`}>
                              {p.advance_paid ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                              Advance {p.advance_paid ? 'paid' : 'pending'}
                            </span>
                            {p.advance_paid && (
                              <span className={`flex items-center gap-1 ${p.final_paid ? 'text-emerald-400' : 'text-slate-500'}`}>
                                {p.final_paid ? <CheckCircle2 size={11} /> : <Clock size={11} />}
                                Final {p.final_paid ? 'paid' : 'pending'}
                              </span>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="flex flex-row lg:flex-col gap-2 shrink-0 flex-wrap">
                        {/* Review pending projects */}
                        {p.status === 'pending' && (
                          <button
                            onClick={() => setReviewProject(p)}
                            className="btn-primary text-xs px-4 py-2 gap-1.5 whitespace-nowrap"
                          >
                            <CheckCircle2 size={13} className="relative z-10" />
                            <span className="relative z-10">Review</span>
                          </button>
                        )}

                        {/* Confirm advance payment */}
                        {p.status === 'accepted' && !p.advance_paid && (
                          <button
                            onClick={() => confirmAdvance(p.id)}
                            disabled={confirmingId === p.id}
                            className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all whitespace-nowrap disabled:opacity-50"
                          >
                            <IndianRupee size={12} />
                            {confirmingId === p.id ? 'Confirming...' : 'Confirm Advance'}
                          </button>
                        )}

                        {/* Confirm final payment */}
                        {(p.status === 'delivered' || p.status === 'completed') && p.advance_paid && !p.final_paid && (
                          <button
                            onClick={() => confirmFinal(p.id)}
                            disabled={confirmingId === p.id}
                            className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 hover:bg-emerald-500/25 transition-all whitespace-nowrap disabled:opacity-50"
                          >
                            <IndianRupee size={12} />
                            {confirmingId === p.id ? 'Confirming...' : 'Confirm Final'}
                          </button>
                        )}

                        {/* Cancel overdue */}
                        {overdue && (
                          <button
                            onClick={() => cancelProject(p.id)}
                            className="flex items-center gap-1.5 text-xs px-4 py-2 rounded-xl bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25 transition-all whitespace-nowrap"
                          >
                            <XCircle size={12} />
                            Cancel Project
                          </button>
                        )}

                        {/* Edit / update */}
                        <button
                          onClick={() => setEditProject(p)}
                          className="flex items-center gap-1.5 btn-secondary text-xs px-4 py-2 whitespace-nowrap"
                        >
                          <Edit3 size={12} />
                          Update
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )
              })}
            </div>
          )}
        </motion.div>
      </main>
    </div>
  )
}
