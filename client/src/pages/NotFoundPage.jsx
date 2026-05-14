import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-dark-900 grid-bg flex items-center justify-center text-center px-4">
      <div>
        <p className="text-8xl font-display font-black gradient-text mb-4">404</p>
        <h1 className="text-2xl font-bold text-slate-100 mb-3">Page Not Found</h1>
        <p className="text-slate-400 mb-8">The page you're looking for doesn't exist or was moved.</p>
        <Link to="/" className="btn-primary px-6 py-3">← Back to Home</Link>
      </div>
    </div>
  )
}
