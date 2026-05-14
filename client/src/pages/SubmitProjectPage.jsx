import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import toast from 'react-hot-toast'
import Sidebar from '../components/Sidebar'
import API from '../api/axios'
import { CATEGORIES } from '../components/StatusBadge'
import { Upload, X, FileText, Rocket, ArrowLeft, Info } from 'lucide-react'

const card = {
  background: 'rgba(255,255,255,0.03)',
  border: '1px solid rgba(255,255,255,0.07)',
  borderRadius: '16px',
  padding: '28px',
  marginBottom: '20px',
}

const sectionTitle = {
  fontSize: '15px',
  fontWeight: 700,
  color: '#f1f5f9',
  fontFamily: 'Inter,sans-serif',
  marginBottom: '20px',
  paddingBottom: '14px',
  borderBottom: '1px solid rgba(255,255,255,0.06)',
}

const labelStyle = {
  display: 'block',
  fontSize: '13px',
  fontWeight: 500,
  color: '#94a3b8',
  marginBottom: '6px',
}

export default function SubmitProjectPage() {
  const navigate = useNavigate()
  const fileRef = useRef()
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState([])
  const [form, setForm] = useState({
    title: '', description: '', category: '', budget_min: '',
    budget_max: '', deadline: '', tech_stack: '', requirements: '',
  })

  const f = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const handleFiles = (e) => {
    const selected = Array.from(e.target.files)
    const valid = selected.filter(file => file.size <= 10 * 1024 * 1024)
    if (valid.length < selected.length) toast.error('Some files exceed 10 MB and were excluded')
    setFiles(prev => [...prev, ...valid])
  }

  const removeFile = (i) => setFiles(prev => prev.filter((_, idx) => idx !== i))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.category) { toast.error('Please select a project category'); return }
    if (parseFloat(form.budget_min) > parseFloat(form.budget_max)) {
      toast.error('Minimum budget cannot exceed maximum budget'); return
    }
    setLoading(true)
    try {
      const fd = new FormData()
      Object.entries(form).forEach(([k, v]) => fd.append(k, v))
      files.forEach(file => fd.append('files', file))
      await API.post('/api/projects/submit', fd, { headers: { 'Content-Type': 'multipart/form-data' } })
      toast.success('Project submitted successfully!')
      navigate('/dashboard')
    } catch (err) {
      toast.error(err.response?.data?.detail || 'Submission failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#060818' }}>
      <Sidebar />
      <main style={{ flex: 1, padding: '36px 40px', overflowY: 'auto' }}>
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>

          {/* Header */}
          <button
            onClick={() => navigate('/dashboard')}
            style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#64748b', fontSize: '13px', background: 'none', border: 'none', cursor: 'pointer', marginBottom: '20px', padding: 0, transition: 'color 0.2s' }}
            onMouseEnter={e => e.currentTarget.style.color = '#94a3b8'}
            onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
          >
            <ArrowLeft size={14} /> Back to Dashboard
          </button>

          <div style={{ marginBottom: '28px' }}>
            <h1 className="gradient-text" style={{ fontSize: '28px', fontWeight: 800, fontFamily: 'Inter,sans-serif', lineHeight: 1.1, marginBottom: '6px' }}>
              Submit a New Project
            </h1>
            <p style={{ color: '#64748b', fontSize: '13px' }}>
              Fill in the details below — our team will review your request within 24–48 hours.
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ maxWidth: '720px' }}>

            {/* Project Info */}
            <div style={card}>
              <h2 style={sectionTitle}>Project Information</h2>

              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Project Title *</label>
                <input required value={form.title} onChange={f('title')} className="input-field"
                  placeholder="e.g. E-commerce Website with Admin Dashboard" />
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Project Category *</label>
                <select required value={form.category} onChange={f('category')} className="input-field">
                  <option value="">Select a category</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Project Description *</label>
                <textarea required value={form.description} onChange={f('description')}
                  rows={5} className="input-field" style={{ resize: 'none' }}
                  placeholder="Describe your project in detail: what it should do, who will use it, any specific features required..." />
                <p style={{ fontSize: '11px', color: '#475569', marginTop: '4px' }}>{form.description.length} characters</p>
              </div>

              <div style={{ marginBottom: '18px' }}>
                <label style={labelStyle}>Specific Requirements</label>
                <textarea value={form.requirements} onChange={f('requirements')}
                  rows={3} className="input-field" style={{ resize: 'none' }}
                  placeholder="Any specific technologies, design guidelines, or constraints..." />
              </div>

              <div>
                <label style={labelStyle}>Preferred Tech Stack</label>
                <input value={form.tech_stack} onChange={f('tech_stack')} className="input-field"
                  placeholder="e.g. React, Python, PostgreSQL (comma-separated)" />
              </div>
            </div>

            {/* Budget & Timeline */}
            <div style={card}>
              <h2 style={sectionTitle}>Budget & Timeline</h2>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '18px' }}>
                <div>
                  <label style={labelStyle}>Minimum Budget (₹) *</label>
                  <input type="number" required min="0" value={form.budget_min} onChange={f('budget_min')}
                    className="input-field" placeholder="5000" />
                </div>
                <div>
                  <label style={labelStyle}>Maximum Budget (₹) *</label>
                  <input type="number" required min="0" value={form.budget_max} onChange={f('budget_max')}
                    className="input-field" placeholder="20000" />
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '10px 14px', background: 'rgba(99,102,241,0.07)', border: '1px solid rgba(99,102,241,0.15)', borderRadius: '10px', marginBottom: '18px' }}>
                <Info size={14} style={{ color: '#818cf8', marginTop: '1px', flexShrink: 0 }} />
                <p style={{ fontSize: '12px', color: '#94a3b8', lineHeight: 1.5 }}>
                  We follow a <strong style={{ color: '#818cf8' }}>50% advance payment</strong> model after project acceptance. The remaining 50% is due upon delivery.
                </p>
              </div>

              <div>
                <label style={labelStyle}>Expected Deadline</label>
                <input type="date" value={form.deadline} onChange={f('deadline')}
                  className="input-field" min={new Date().toISOString().split('T')[0]} />
              </div>
            </div>

            {/* File Upload */}
            <div style={card}>
              <h2 style={sectionTitle}>Supporting Files</h2>
              <p style={{ color: '#64748b', fontSize: '13px', marginBottom: '16px' }}>
                Upload wireframes, design references, documents, or any relevant files. (Max 10 MB each)
              </p>

              <div
                onClick={() => fileRef.current?.click()}
                style={{ border: '2px dashed rgba(255,255,255,0.1)', borderRadius: '12px', padding: '36px 24px', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.4)'; e.currentTarget.style.background = 'rgba(99,102,241,0.04)' }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.background = 'transparent' }}
              >
                <Upload size={28} style={{ color: '#475569', margin: '0 auto 10px', display: 'block' }} />
                <p style={{ color: '#94a3b8', fontSize: '14px', fontWeight: 500, marginBottom: '4px' }}>Click to upload files</p>
                <p style={{ color: '#475569', fontSize: '12px' }}>PDF, DOC, PNG, JPG, ZIP — up to 10 MB each</p>
                <input ref={fileRef} type="file" multiple style={{ display: 'none' }}
                  accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.zip,.txt,.xlsx"
                  onChange={handleFiles} />
              </div>

              {files.length > 0 && (
                <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {files.map((file, i) => (
                    <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: '9px', padding: '10px 14px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <FileText size={14} style={{ color: '#6366f1' }} />
                        <span style={{ fontSize: '13px', color: '#94a3b8', maxWidth: '280px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>
                        <span style={{ fontSize: '11px', color: '#475569' }}>({(file.size / 1024).toFixed(0)} KB)</span>
                      </div>
                      <button type="button" onClick={() => removeFile(i)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b', padding: '2px', display: 'flex', transition: 'color 0.2s' }}
                        onMouseEnter={e => e.currentTarget.style.color = '#f87171'}
                        onMouseLeave={e => e.currentTarget.style.color = '#64748b'}
                      >
                        <X size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Submit */}
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="submit" disabled={loading} className="btn-primary"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 28px', fontSize: '14px' }}>
                {loading ? (
                  <>
                    <span style={{ width: '15px', height: '15px', border: '2px solid rgba(255,255,255,0.3)', borderTopColor: 'white', borderRadius: '50%', display: 'inline-block', position: 'relative', zIndex: 1 }} className="animate-spin" />
                    <span style={{ position: 'relative', zIndex: 1 }}>Submitting...</span>
                  </>
                ) : (
                  <>
                    <Rocket size={15} style={{ position: 'relative', zIndex: 1 }} />
                    <span style={{ position: 'relative', zIndex: 1 }}>Submit Project Request</span>
                  </>
                )}
              </button>
              <button type="button" onClick={() => navigate('/dashboard')} className="btn-secondary"
                style={{ padding: '12px 24px', fontSize: '14px' }}>
                Cancel
              </button>
            </div>

          </form>
        </motion.div>
      </main>
    </div>
  )
}
