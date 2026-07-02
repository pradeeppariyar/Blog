import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, type Post } from '../lib/supabase'
import { formatDate } from '../lib/utils'
import AdminLayout from '../components/AdminLayout'

export default function AdminPosts() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const load = () => {
    setLoading(true)
    supabase
      .from('posts')
      .select('*')
      .order('created_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) setError(error.message)
        else setPosts(data ?? [])
        setLoading(false)
      })
  }

  useEffect(() => {
    load()
  }, [])

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return
    setDeletingId(id)
    const { error } = await supabase.from('posts').delete().eq('id', id)
    setDeletingId(null)
    if (error) {
      setError(error.message)
      return
    }
    setPosts((prev) => prev.filter((p) => p.id !== id))
  }

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl font-bold text-ink-950 mb-1">Articles</h1>
          <p className="text-sm text-ink-500">Create, edit, and publish your content.</p>
        </div>
        <Link to="/admin/new" className="btn-primary">
          + New article
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 rounded-lg px-4 py-3 text-sm mb-6">
          {error}
        </div>
      )}

      {loading ? (
        <div className="w-8 h-8 border-2 border-ink-200 border-t-ink-900 rounded-full animate-spin" />
      ) : posts.length === 0 ? (
        <div className="card p-12 text-center">
          <p className="text-ink-600 mb-4">You haven't written any articles yet.</p>
          <Link to="/admin/new" className="btn-primary">Write your first article</Link>
        </div>
      ) : (
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-ink-50 border-b border-ink-100">
              <tr>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-ink-500 px-5 py-3">
                  Title
                </th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-ink-500 px-5 py-3 hidden sm:table-cell">
                  Status
                </th>
                <th className="text-left text-xs font-semibold uppercase tracking-wider text-ink-500 px-5 py-3 hidden md:table-cell">
                  Published
                </th>
                <th className="text-right text-xs font-semibold uppercase tracking-wider text-ink-500 px-5 py-3">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink-100">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-ink-50/50 transition-colors">
                  <td className="px-5 py-4">
                    <Link
                      to={`/admin/edit/${post.id}`}
                      className="font-medium text-ink-900 hover:text-ink-600 transition-colors"
                    >
                      {post.title}
                    </Link>
                    <p className="text-xs text-ink-400 mt-0.5">/{post.slug}</p>
                  </td>
                  <td className="px-5 py-4 hidden sm:table-cell">
                    <StatusBadge status={post.status} />
                  </td>
                  <td className="px-5 py-4 text-sm text-ink-500 hidden md:table-cell">
                    {formatDate(post.published_at) || '—'}
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        to={`/admin/edit/${post.id}`}
                        className="btn-secondary text-xs px-3 py-1.5"
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id, post.title)}
                        disabled={deletingId === post.id}
                        className="btn-danger text-xs px-3 py-1.5"
                      >
                        {deletingId === post.id ? 'Deleting…' : 'Delete'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AdminLayout>
  )
}

function StatusBadge({ status }: { status: 'draft' | 'published' }) {
  if (status === 'published') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700 bg-green-50 border border-green-100 rounded-full px-2.5 py-1">
        <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
        Published
      </span>
    )
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-600 bg-ink-100 border border-ink-200 rounded-full px-2.5 py-1">
      <span className="w-1.5 h-1.5 rounded-full bg-ink-400" />
      Draft
    </span>
  )
}
