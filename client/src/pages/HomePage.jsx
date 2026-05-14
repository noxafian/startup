
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { useAuth } from '../context/AuthContext'
import {
  Globe, Layers, Server, Bot, Terminal, Shield, Smartphone,
  GraduationCap, Bug, Plug, Briefcase, AppWindow,
  ArrowRight, CheckCircle, Star, Zap, Clock, Users, Award,
  Mail, MapPin, ChevronRight,
} from 'lucide-react'
import logo from '../assets/logo.png'

const fadeUp = { hidden: { opacity: 0, y: 24 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } }

/* ─── Data ─────────────────────────────────────────────────────────────────── */
const services = [
  { icon: Globe,        title: 'Full-Stack Development',  desc: 'React, Node, Django, FastAPI — complete web solutions built to scale.',           grad: 'from-blue-500/20 to-cyan-500/20',     iconCls: 'text-blue-400'    },
  { icon: Layers,       title: 'MERN Stack Projects',     desc: 'MongoDB, Express, React, Node.js — modern JavaScript full-stack apps.',           grad: 'from-indigo-500/20 to-violet-500/20', iconCls: 'text-indigo-400'  },
  { icon: Server,       title: 'Backend Development',     desc: 'Robust APIs, microservices, and server-side architecture for any project.',        grad: 'from-violet-500/20 to-purple-500/20', iconCls: 'text-violet-400'  },
  { icon: Bot,          title: 'ML & AI Projects',        desc: 'Machine learning models, AI integrations, NLP, and data science pipelines.',      grad: 'from-emerald-500/20 to-teal-500/20',  iconCls: 'text-emerald-400' },
  { icon: Terminal,     title: 'Python Automation',       desc: 'Scripts, bots, scrapers, and workflow automation to save you hours of work.',      grad: 'from-yellow-500/20 to-amber-500/20',  iconCls: 'text-yellow-400'  },
  { icon: Shield,       title: 'Cybersecurity Tools',     desc: 'Penetration testing tools, security scanners, and vulnerability assessment.',     grad: 'from-red-500/20 to-rose-500/20',      iconCls: 'text-red-400'     },
  { icon: Smartphone,   title: 'Mobile Apps',             desc: 'React Native and Flutter cross-platform mobile applications.',                    grad: 'from-pink-500/20 to-fuchsia-500/20',  iconCls: 'text-pink-400'    },
  { icon: GraduationCap,title: 'Academic Projects',       desc: 'College and university projects with proper documentation and presentation.',     grad: 'from-sky-500/20 to-blue-500/20',      iconCls: 'text-sky-400'     },
  { icon: Bug,          title: 'Bug Fixing & Debugging',  desc: 'Fast diagnosis and resolution of existing bugs in your codebase.',                grad: 'from-orange-500/20 to-red-500/20',    iconCls: 'text-orange-400'  },
  { icon: Plug,         title: 'API Development',         desc: 'RESTful and GraphQL APIs, third-party integrations, and webhook systems.',        grad: 'from-teal-500/20 to-cyan-500/20',     iconCls: 'text-teal-400'    },
  { icon: Briefcase,    title: 'Custom Software',         desc: 'Tailor-made software solutions built precisely to your business needs.',          grad: 'from-indigo-500/20 to-blue-500/20',   iconCls: 'text-indigo-400'  },
  { icon: AppWindow,    title: 'Web Applications',        desc: 'Single-page apps, dashboards, portals, and enterprise-grade web platforms.',      grad: 'from-violet-500/20 to-indigo-500/20', iconCls: 'text-violet-400'  },
]

const technologies = [
  'React', 'Python', 'FastAPI', 'Django', 'Node.js', 'MongoDB',
  'MySQL', 'PostgreSQL', 'TensorFlow', 'Flutter', 'Docker', 'AWS',
  'TypeScript', 'Next.js', 'Redis', 'Tailwind CSS',
]

const steps = [
  { num: '01', title: 'Submit Your Project',      desc: 'Fill in your project details, requirements, budget, and deadline. Free to submit — no upfront cost.', grad: 'from-indigo-500 to-violet-500'  },
  { num: '02', title: 'We Review & Quote',         desc: 'Our team reviews within 24–48 hours, sets the exact price, and sends you payment details.',           grad: 'from-violet-500 to-purple-500'  },
  { num: '03', title: 'Pay 50% & We Start',        desc: 'Pay the advance via UPI within 2–4 days. Development begins immediately after confirmation.',          grad: 'from-purple-500 to-pink-500'    },
  { num: '04', title: 'Delivery & Final Payment',  desc: 'Receive your completed project, review it, then pay the remaining 50% to close the project.',         grad: 'from-emerald-500 to-teal-500'   },
]

const testimonials = [
  { name: 'Rahul Sharma',  role: 'Final Year Student', org: 'IIT Bombay',   text: 'Got my ML college project done in just 5 days. Absolutely professional work and detailed explanation provided!',                          rating: 5, project: 'ML Classification Model'    },
  { name: 'Priya Mehta',   role: 'Startup Founder',    org: 'TechVentures', text: 'Built our entire MERN stack platform from scratch. The code quality was exceptional and the team was very responsive.',                    rating: 5, project: 'MERN Stack Platform'        },
  { name: 'Arjun Verma',   role: 'Freelance Designer', org: 'Independent',  text: 'Needed a Python automation script urgently. Nexafian delivered in 2 days — exactly what I needed!',                                       rating: 5, project: 'Python Automation Script'   },
]

const whyUs = [
  { icon: Zap,    title: 'Fast Turnaround',    desc: 'Most projects delivered within 3–7 days. Urgent deadline? We can move faster.' },
  { icon: Shield, title: 'Quality Guaranteed', desc: 'Clean, well-documented code. We do not ship until you are fully satisfied.'    },
  { icon: Users,  title: 'Dedicated Support',  desc: 'Direct chat with your developer throughout the entire project lifecycle.'      },
]

/* ─── Section label component ──────────────────────────────────────────────── */
function SectionLabel({ children }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1rem' }}>
      <span style={{
        display: 'inline-flex', alignItems: 'center',
        padding: '0.25rem 0.875rem',
        borderRadius: '0.375rem',
        fontSize: '0.7rem', fontWeight: 700,
        background: 'rgba(99,102,241,0.15)',
        color: '#a5b4fc',
        border: '1px solid rgba(99,102,241,0.3)',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
      }}>
        {children}
      </span>
    </div>
  )
}

/* ─── Main component ────────────────────────────────────────────────────────── */
export default function HomePage() {
  const { isAuthenticated, isAdmin } = useAuth()

  return (
    <div style={{ minHeight: '100vh', background: '#060818' }}>
      <Navbar />

      {/* ══════════════════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════════════════ */}
      <section style={{ position: 'relative', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', paddingTop: '4rem' }}
        className="grid-bg">
        {/* Glow orbs */}
        <div style={{ position:'absolute', top:'20%', left:'15%', width:'480px', height:'480px', background:'rgba(99,102,241,0.12)', borderRadius:'50%', filter:'blur(80px)', pointerEvents:'none' }} />
        <div style={{ position:'absolute', bottom:'20%', right:'15%', width:'360px', height:'360px', background:'rgba(139,92,246,0.12)', borderRadius:'50%', filter:'blur(80px)', pointerEvents:'none' }} />

        <div style={{ position:'relative', zIndex:10, textAlign:'center', maxWidth:'900px', margin:'0 auto', padding:'0 1.5rem' }}>
          {/* Live badge */}
          <motion.div initial={{ opacity:0, scale:0.9 }} animate={{ opacity:1, scale:1 }} transition={{ duration:0.5 }}
            style={{ display:'inline-flex', alignItems:'center', gap:'0.5rem', background:'rgba(255,255,255,0.04)', backdropFilter:'blur(20px)', border:'1px solid rgba(99,102,241,0.25)', borderRadius:'9999px', padding:'0.4rem 1rem', fontSize:'0.85rem', color:'#a5b4fc', marginBottom:'2rem' }}>
            <span style={{ width:'8px', height:'8px', borderRadius:'50%', background:'#06d6a0', animation:'pulse 2s infinite', flexShrink:0 }} />
            Open for new projects
            <span style={{ color:'#475569', margin:'0 0.25rem' }}>·</span>
            <span style={{ color:'#06d6a0', fontWeight:600 }}>24h response</span>
          </motion.div>

          {/* Headline */}
          <motion.h1 variants={fadeUp} initial="hidden" animate="visible" transition={{ delay:0.1 }}
            style={{ fontFamily:"'Syne', sans-serif", fontSize:'clamp(2.5rem, 6vw, 4.5rem)', fontWeight:800, lineHeight:1.1, marginBottom:'1.5rem', color:'#f1f5f9' }}>
            Build Your Next{' '}
            <span className="gradient-text">Software Project</span>
            <br />with Expert Developers
          </motion.h1>

          {/* Subtext */}
          <motion.p variants={fadeUp} initial="hidden" animate="visible" transition={{ delay:0.2 }}
            style={{ fontSize:'1.125rem', color:'#94a3b8', maxWidth:'600px', margin:'0 auto 2.5rem', lineHeight:1.7 }}>
            From full-stack apps to AI/ML projects — Nexafian Tech delivers production-ready software.
            Submit your project, get a quote, and we'll handle the rest.
          </motion.p>

          {/* CTA buttons */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ delay:0.3 }}
            style={{ display:'flex', flexWrap:'wrap', gap:'1rem', justifyContent:'center', marginBottom:'2rem' }}>
            {isAuthenticated() ? (
              <>
                <Link to="/submit-project" className="btn-primary" style={{ fontSize:'1rem', padding:'0.875rem 2rem', gap:'0.5rem' }}>
                  <Zap size={18} style={{ position:'relative', zIndex:1 }} />
                  <span style={{ position:'relative', zIndex:1 }}>Submit a Project</span>
                </Link>
                <Link to={isAdmin() ? '/admin' : '/dashboard'} className="btn-secondary" style={{ fontSize:'1rem', padding:'0.875rem 2rem', gap:'0.5rem' }}>
                  <ArrowRight size={18} /> Go to Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link to="/register" className="btn-primary" style={{ fontSize:'1rem', padding:'0.875rem 2rem', gap:'0.5rem' }}>
                  <Zap size={18} style={{ position:'relative', zIndex:1 }} />
                  <span style={{ position:'relative', zIndex:1 }}>Start Your Project — Free</span>
                </Link>
                <Link to="/login" className="btn-secondary" style={{ fontSize:'1rem', padding:'0.875rem 2rem' }}>
                  Sign In
                </Link>
              </>
            )}
          </motion.div>

          {/* Trust pills */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ delay:0.35 }}
            style={{ display:'flex', flexWrap:'wrap', justifyContent:'center', gap:'1.25rem', marginBottom:'3.5rem' }}>
            {['Free to submit', 'No hidden fees', '50% advance model', 'Source code included'].map(b => (
              <span key={b} style={{ display:'flex', alignItems:'center', gap:'0.375rem', fontSize:'0.8rem', color:'#64748b' }}>
                <CheckCircle size={13} style={{ color:'#06d6a0', flexShrink:0 }} />{b}
              </span>
            ))}
          </motion.div>

          {/* Stats row */}
          <motion.div variants={fadeUp} initial="hidden" animate="visible" transition={{ delay:0.45 }}
            style={{ display:'grid', gridTemplateColumns:'repeat(4, 1fr)', gap:'1rem', maxWidth:'560px', margin:'0 auto' }}>
            {[
              { val:'50+', label:'Projects Delivered', icon: Award },
              { val:'13',  label:'Service Categories',  icon: Layers },
              { val:'24h', label:'Avg Response Time',   icon: Clock },
              { val:'100%',label:'Client Satisfaction', icon: Star },
            ].map(({ val, label, icon: Icon }) => (
              <div key={label} style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1rem', padding:'1rem 0.5rem', textAlign:'center' }}>
                <Icon size={16} style={{ color:'#818cf8', margin:'0 auto 0.5rem' }} />
                <div style={{ fontFamily:"'Syne',sans-serif", fontSize:'1.5rem', fontWeight:800 }} className="gradient-text">{val}</div>
                <div style={{ fontSize:'0.7rem', color:'#64748b', marginTop:'0.25rem', lineHeight:1.3 }}>{label}</div>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          SERVICES
      ══════════════════════════════════════════════════════════ */}
      <section id="services" style={{ padding:'6rem 1.5rem' }}>
        <div style={{ maxWidth:'1200px', margin:'0 auto' }}>
          {/* Heading */}
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once:true }}
            style={{ textAlign:'center', marginBottom:'3.5rem' }}>
            <SectionLabel>What We Build</SectionLabel>
            <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:'clamp(2rem,4vw,3rem)', fontWeight:800, color:'#f1f5f9', marginTop:'0.75rem' }}>
              Our <span className="gradient-text">Services</span>
            </h2>
            <p style={{ color:'#94a3b8', marginTop:'1rem', fontSize:'1.05rem', maxWidth:'480px', margin:'1rem auto 0' }}>
              Expert development across every domain — from web to AI.
            </p>
          </motion.div>

          {/* Cards grid */}
          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(240px, 1fr))', gap:'1rem' }}>
            {services.map((s, i) => {
              const Icon = s.icon
              return (
                <motion.div key={s.title} variants={fadeUp} initial="hidden" whileInView="visible"
                  viewport={{ once:true }} transition={{ delay: i * 0.04 }}
                  className="glass glass-hover"
                  style={{ borderRadius:'1.25rem', padding:'1.5rem', cursor:'default', background:`linear-gradient(135deg, ${s.grad.replace('from-','').replace(' to-',' , ')})` }}>
                  {/* Icon box */}
                  <div style={{ width:'44px', height:'44px', borderRadius:'0.75rem', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center', marginBottom:'1rem' }}>
                    <Icon size={20} className={s.iconCls} />
                  </div>
                  <h3 style={{ fontWeight:600, color:'#f1f5f9', fontSize:'0.95rem', marginBottom:'0.5rem' }}>{s.title}</h3>
                  <p style={{ color:'#94a3b8', fontSize:'0.8rem', lineHeight:1.6 }}>{s.desc}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          TECHNOLOGIES
      ══════════════════════════════════════════════════════════ */}
      <section id="technologies" style={{ padding:'5rem 1.5rem', background:'rgba(13,16,38,0.6)' }}>
        <div style={{ maxWidth:'900px', margin:'0 auto' }}>
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once:true }}
            style={{ textAlign:'center', marginBottom:'3rem' }}>
            <SectionLabel>Our Stack</SectionLabel>
            <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:'clamp(2rem,4vw,3rem)', fontWeight:800, color:'#f1f5f9', marginTop:'0.75rem' }}>
              Technologies We <span className="gradient-text">Work With</span>
            </h2>
          </motion.div>

          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once:true }}
            style={{ display:'flex', flexWrap:'wrap', justifyContent:'center', gap:'0.75rem' }}>
            {technologies.map(t => (
              <span key={t} style={{
                display:'inline-flex', alignItems:'center',
                padding:'0.5rem 1.125rem',
                borderRadius:'9999px',
                fontSize:'0.875rem', fontWeight:500,
                color:'#cbd5e1',
                background:'rgba(255,255,255,0.05)',
                border:'1px solid rgba(255,255,255,0.1)',
                cursor:'default',
                transition:'all 0.2s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor='rgba(99,102,241,0.5)'; e.currentTarget.style.color='#a5b4fc'; e.currentTarget.style.transform='scale(1.05)' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor='rgba(255,255,255,0.1)'; e.currentTarget.style.color='#cbd5e1'; e.currentTarget.style.transform='scale(1)' }}>
                {t}
              </span>
            ))}
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════════════════ */}
      <section id="how-it-works" style={{ padding:'6rem 1.5rem' }}>
        <div style={{ maxWidth:'1100px', margin:'0 auto' }}>
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once:true }}
            style={{ textAlign:'center', marginBottom:'3.5rem' }}>
            <SectionLabel>Process</SectionLabel>
            <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:'clamp(2rem,4vw,3rem)', fontWeight:800, color:'#f1f5f9', marginTop:'0.75rem' }}>
              How It <span className="gradient-text">Works</span>
            </h2>
            <p style={{ color:'#94a3b8', marginTop:'1rem', maxWidth:'480px', margin:'1rem auto 0' }}>
              Simple, transparent, and fast. From idea to delivery in days.
            </p>
          </motion.div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'1.5rem' }}>
            {steps.map((s, i) => (
              <motion.div key={s.num} variants={fadeUp} initial="hidden" whileInView="visible"
                viewport={{ once:true }} transition={{ delay: i * 0.1 }}
                style={{ position:'relative', background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1.25rem', padding:'2rem 1.5rem', textAlign:'center' }}>
                {/* Gradient circle */}
                <div style={{ width:'56px', height:'56px', borderRadius:'1rem', background:`linear-gradient(135deg, ${s.grad.replace('from-','').replace(' to-',' , ')})`, display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 1rem', boxShadow:'0 8px 24px rgba(0,0,0,0.3)' }}>
                  <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:'1.1rem', color:'white' }}>{s.num}</span>
                </div>
                <h3 style={{ fontWeight:700, color:'#f1f5f9', fontSize:'1rem', marginBottom:'0.625rem' }}>{s.title}</h3>
                <p style={{ color:'#94a3b8', fontSize:'0.82rem', lineHeight:1.65 }}>{s.desc}</p>
                {/* Arrow connector */}
                {i < steps.length - 1 && (
                  <div style={{ display:'none', position:'absolute', top:'50%', right:'-1rem', transform:'translateY(-50%)', zIndex:10 }}
                    className="lg-connector">
                    <div style={{ width:'24px', height:'24px', borderRadius:'50%', background:'#0d1026', border:'1px solid rgba(255,255,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      <ChevronRight size={12} style={{ color:'#818cf8' }} />
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          TESTIMONIALS
      ══════════════════════════════════════════════════════════ */}
      <section id="testimonials" style={{ padding:'6rem 1.5rem', background:'rgba(13,16,38,0.6)' }}>
        <div style={{ maxWidth:'1000px', margin:'0 auto' }}>
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once:true }}
            style={{ textAlign:'center', marginBottom:'3.5rem' }}>
            <SectionLabel>Reviews</SectionLabel>
            <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:'clamp(2rem,4vw,3rem)', fontWeight:800, color:'#f1f5f9', marginTop:'0.75rem' }}>
              What Clients <span className="gradient-text">Say</span>
            </h2>
            <p style={{ color:'#94a3b8', marginTop:'0.75rem' }}>Real feedback from real clients.</p>
          </motion.div>

          <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(280px, 1fr))', gap:'1.5rem' }}>
            {testimonials.map((t, i) => (
              <motion.div key={t.name} variants={fadeUp} initial="hidden" whileInView="visible"
                viewport={{ once:true }} transition={{ delay: i * 0.1 }}
                style={{ background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:'1.25rem', padding:'1.75rem', display:'flex', flexDirection:'column' }}>
                {/* Stars */}
                <div style={{ display:'flex', gap:'3px', marginBottom:'1rem' }}>
                  {[...Array(t.rating)].map((_, j) => (
                    <Star key={j} size={15} style={{ color:'#f59e0b', fill:'#f59e0b' }} />
                  ))}
                </div>
                {/* Quote */}
                <p style={{ color:'#cbd5e1', fontSize:'0.9rem', lineHeight:1.7, flex:1, marginBottom:'1.25rem' }}>
                  "{t.text}"
                </p>
                {/* Project tag */}
                <div style={{ display:'inline-flex', alignItems:'center', padding:'0.2rem 0.6rem', borderRadius:'0.375rem', fontSize:'0.7rem', fontWeight:700, background:'rgba(99,102,241,0.12)', color:'#a5b4fc', border:'1px solid rgba(99,102,241,0.2)', letterSpacing:'0.05em', textTransform:'uppercase', marginBottom:'1rem', alignSelf:'flex-start' }}>
                  {t.project}
                </div>
                {/* Author */}
                <div style={{ display:'flex', alignItems:'center', gap:'0.75rem', paddingTop:'1rem', borderTop:'1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ width:'36px', height:'36px', borderRadius:'50%', background:'linear-gradient(135deg,#818cf8,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:'0.875rem', flexShrink:0 }}>
                    {t.name[0]}
                  </div>
                  <div style={{ flex:1 }}>
                    <p style={{ fontWeight:600, color:'#e2e8f0', fontSize:'0.875rem' }}>{t.name}</p>
                    <p style={{ color:'#64748b', fontSize:'0.75rem', marginTop:'0.125rem' }}>{t.role} · {t.org}</p>
                  </div>
                  <CheckCircle size={14} style={{ color:'#06d6a0', flexShrink:0 }} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          WHY NEXAFIAN
      ══════════════════════════════════════════════════════════ */}
      <section style={{ padding:'5rem 1.5rem' }}>
        <div style={{ maxWidth:'900px', margin:'0 auto' }}>
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once:true }}
            style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(99,102,241,0.2)', borderRadius:'1.5rem', padding:'3rem 2.5rem', position:'relative', overflow:'hidden' }}>
            {/* Glow bg */}
            <div style={{ position:'absolute', inset:0, background:'linear-gradient(135deg, rgba(99,102,241,0.06), rgba(139,92,246,0.06))', pointerEvents:'none' }} />
            <div style={{ position:'relative', zIndex:1 }}>
              <div style={{ textAlign:'center', marginBottom:'2.5rem' }}>
                <SectionLabel>Why Nexafian</SectionLabel>
                <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:'clamp(1.75rem,3.5vw,2.5rem)', fontWeight:800, color:'#f1f5f9', marginTop:'0.75rem' }}>
                  Built for <span className="gradient-text">Developers & Founders</span>
                </h2>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit, minmax(220px, 1fr))', gap:'2rem' }}>
                {whyUs.map(({ icon: Icon, title, desc }) => (
                  <div key={title} style={{ display:'flex', gap:'1rem', alignItems:'flex-start' }}>
                    <div style={{ width:'44px', height:'44px', borderRadius:'0.75rem', background:'rgba(99,102,241,0.12)', border:'1px solid rgba(99,102,241,0.25)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                      <Icon size={20} style={{ color:'#818cf8' }} />
                    </div>
                    <div>
                      <h3 style={{ fontWeight:700, color:'#f1f5f9', fontSize:'0.95rem', marginBottom:'0.375rem' }}>{title}</h3>
                      <p style={{ color:'#94a3b8', fontSize:'0.82rem', lineHeight:1.6 }}>{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          CTA
      ══════════════════════════════════════════════════════════ */}
      <section id="contact" style={{ padding:'6rem 1.5rem', background:'rgba(13,16,38,0.6)' }}>
        <div style={{ maxWidth:'700px', margin:'0 auto', textAlign:'center' }}>
          <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once:true }}>
            <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:'clamp(2rem,5vw,3.25rem)', fontWeight:800, color:'#f1f5f9', lineHeight:1.15, marginBottom:'1.25rem' }}>
              Ready to Build Something <span className="gradient-text">Amazing?</span>
            </h2>
            <p style={{ color:'#94a3b8', fontSize:'1.05rem', lineHeight:1.7, marginBottom:'2.5rem', maxWidth:'520px', margin:'0 auto 2.5rem' }}>
              Submit your project today and get a response within 24–48 hours.
              No upfront cost to enquire — it's completely free to submit.
            </p>
            <div style={{ display:'flex', flexWrap:'wrap', gap:'1rem', justifyContent:'center', marginBottom:'2rem' }}>
              <Link to="/register" className="btn-neon" style={{ fontSize:'1rem', padding:'0.875rem 2rem', gap:'0.5rem' }}>
                <Zap size={18} /> Submit Your Project Free
              </Link>
              <a href="mailto:admin@nexafian.tech" className="btn-secondary" style={{ fontSize:'1rem', padding:'0.875rem 2rem', gap:'0.5rem' }}>
                <Mail size={18} /> Email Us Directly
              </a>
            </div>
            <div style={{ display:'flex', flexWrap:'wrap', justifyContent:'center', gap:'1.5rem' }}>
              {[
                { icon: MapPin,       color:'#818cf8', text:'admin@nexafian.tech'          },
                { icon: CheckCircle,  color:'#06d6a0', text:'50% advance · 50% on delivery' },
                { icon: Clock,        color:'#f59e0b', text:'24–48h response time'          },
              ].map(({ icon: Icon, color, text }) => (
                <span key={text} style={{ display:'flex', alignItems:'center', gap:'0.375rem', fontSize:'0.85rem', color:'#64748b' }}>
                  <Icon size={13} style={{ color, flexShrink:0 }} />{text}
                </span>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════
          FOOTER
      ══════════════════════════════════════════════════════════ */}
      <footer style={{ borderTop:'1px solid rgba(255,255,255,0.06)', padding:'2.5rem 1.5rem' }}>
        <div style={{ maxWidth:'1100px', margin:'0 auto' }}>
          <div style={{ display:'flex', flexWrap:'wrap', alignItems:'center', justifyContent:'space-between', gap:'1.5rem' }}>
            {/* Brand */}
            <Link to="/" style={{ display:'flex', alignItems:'center', gap:'0.625rem', textDecoration:'none' }}>
              <img 
                src={logo} 
                alt="Nexafian Tech Logo" 
                style={{ height:'32px', width:'auto', transition:'all 0.3s' }}
                onMouseEnter={e => e.currentTarget.style.filter='drop-shadow(0 0 10px rgba(99,102,241,0.4))'}
                onMouseLeave={e => e.currentTarget.style.filter='none'}
              />
              <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:700 }} className="gradient-text">Nexafian Tech</span>
            </Link>
            {/* Nav links */}
            <div style={{ display:'flex', flexWrap:'wrap', gap:'1.5rem' }}>
              {[['/#services','Services'],['/#how-it-works','How It Works'],['/#testimonials','Reviews'],['mailto:admin@nexafian.tech','Contact']].map(([href, label]) => (
                <a key={label} href={href} style={{ color:'#64748b', fontSize:'0.875rem', textDecoration:'none', transition:'color 0.2s' }}
                  onMouseEnter={e => e.currentTarget.style.color='#818cf8'}
                  onMouseLeave={e => e.currentTarget.style.color='#64748b'}>
                  {label}
                </a>
              ))}
            </div>
            <p style={{ color:'#475569', fontSize:'0.8rem' }}>© {new Date().getFullYear()} Nexafian Tech</p>
          </div>
          <div style={{ height:'1px', background:'linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)', margin:'1.5rem 0' }} />
          <p style={{ textAlign:'center', color:'#475569', fontSize:'0.75rem' }}>
            Built with ❤️ in India · Production-ready software, delivered fast.
          </p>
        </div>
      </footer>
    </div>
  )
}
