import { Routes, Route, Link, useLocation } from 'react-router-dom'
import Home from './pages/Home'
import Article from './pages/Article'
import AdminLogin from './pages/AdminLogin'
import AdminPosts from './pages/AdminPosts'
import AdminEditor from './pages/AdminEditor'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  const location = useLocation()
  const isAdmin = location.pathname.startsWith('/admin')

  return (
    <div className="min-h-screen flex flex-col">
      {!isAdmin && <PublicHeader />}
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/article/:slug" element={<Article />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute>
                <AdminPosts />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/new"
            element={
              <ProtectedRoute>
                <AdminEditor />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/edit/:id"
            element={
              <ProtectedRoute>
                <AdminEditor />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!isAdmin && <Footer />}
    </div>
  )
}

function PublicHeader() {
  return (
    <header className="sticky top-0 z-40 bg-ink-50/80 backdrop-blur-md border-b border-ink-100">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <span className="w-8 h-8 rounded-lg bg-ink-900 text-white flex items-center justify-center font-bold text-lg group-hover:scale-105 transition-transform">
            L
          </span>
          <span className="font-serif text-xl font-semibold text-ink-950 tracking-tight">
            The Ledger
          </span>
        </Link>
        <nav className="flex items-center gap-6">
          <Link
            to="/"
            className="text-sm font-medium text-ink-600 hover:text-ink-900 transition-colors"
          >
            Articles
          </Link>
          <Link
            to="/admin"
            className="text-sm font-medium text-ink-600 hover:text-ink-900 transition-colors"
          >
            Admin
          </Link>
        </nav>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="border-t border-ink-100 bg-white">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded-lg bg-ink-900 text-white flex items-center justify-center font-bold text-sm">
            L
          </span>
          <span className="font-serif text-lg font-semibold text-ink-950">The Ledger</span>
        </div>
        <p className="text-sm text-ink-500">
          Thoughtful writing, published with care.
        </p>
      </div>
    </footer>
  )
}

function NotFound() {
  return (
    <div className="max-w-2xl mx-auto px-5 py-24 text-center">
      <h1 className="font-serif text-5xl font-bold text-ink-950 mb-4">404</h1>
      <p className="text-ink-600 mb-8">This page could not be found.</p>
      <Link to="/" className="btn-primary">Back home</Link>
    </div>
  )
}
