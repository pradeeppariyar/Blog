import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { signOut, session } = useAuth()
  const navigate = useNavigate()

  const handleSignOut = async () => {
    await signOut()
    navigate('/admin/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-ink-50">
      <header className="bg-white border-b border-ink-100 sticky top-0 z-40">
        <div className="max-w-5xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link to="/admin" className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-lg bg-ink-900 text-white flex items-center justify-center font-bold text-lg">
                L
              </span>
              <span className="font-serif text-lg font-semibold text-ink-950">Admin</span>
            </Link>
            <Link
              to="/"
              className="text-sm text-ink-500 hover:text-ink-900 transition-colors"
            >
              View site ↗
            </Link>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-ink-500 hidden sm:inline">
              {session?.user?.email}
            </span>
            <button onClick={handleSignOut} className="btn-secondary text-sm">
              Sign out
            </button>
          </div>
        </div>
      </header>
      <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8">{children}</div>
    </div>
  )
}
