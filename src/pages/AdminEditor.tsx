import { useEffect, useState } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { supabase } from '../lib/supabase'
import { slugify, readingTime } from '../lib/utils'
import AdminLayout from '../components/AdminLayout'

type FormData = {
  title: string
  slug: string
  excerpt: string
  content: string
  cover_image_url: string
  status: 'draft' | 'published'
}

const empty: FormData = {
  title: '',
  slug: '',
  excerpt: '',
  content: '',
  cover_image_url: '',
  status: 'draft',
}

export default function AdminEditor() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const isEditing = Boolean(id)

  const [form, setForm] = useState<FormData>(empty)
  const [slugTouched, setSlugTouched] = useState(false)
  const [loading, setLoading] = useState(isEditing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showPreview, setShowPreview] = useState(false)

  useEffect(() => {
    if (!id) return
    supabase
      .from('posts')
      .select('*')
      .eq('id', id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          setError(error.message)
          setLoading(false)
          return
        }
        if (!data) {
          setError('Article not found')
          setLoading(false)
          return
        }
        setForm({
          title: data.title,
          slug: data.slug,
          excerpt: data.excerpt ?? '',
          content: data.content,
          cover_image_url: data.cover_image_url ?? '',
          status: data.status,
        })
        setSlugTouched(true)
        setLoading(false)
      })
  }, [id])

  const update = (field: keyof FormData, value: string) => {
    setForm((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'title' && !slugTouched) {
        next.slug = slugify(value)
      }
      if (field === 'slug') {
        next.slug = slugify(value)
      }
      return next
    })
  }

  const handleSave = async (publish: boolean) => {
    setError(null)
    if (!form.title.trim()) {
      setError('Title is required.')
      return
    }
    if (!form.slug.trim()) {
      setError('Slug is required.')
      return
    }
    if (!form.content.trim()) {
      setError('Content is required.')
      return
    }

    setSaving(true)
    const status: 'draft' | 'published' = publish ? 'published' : form.status
    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim(),
      excerpt: form.excerpt.trim() || null,
      content: form.content,
      cover_image_url: form.cover_image_url.trim() || null,
      status,
      published_at: status === 'published' ? new Date().toISOString() : null,
    }

    let result
    if (isEditing && id) {
      result = await supabase.from('posts').update(payload).eq('id', id).select().single()
    } else {
      result = await supabase.from('posts').insert(payload).select().single()
    }

    setSaving(false)
    if (result.error) {
      setError(result.error.message)
      return
    }
    navigate('/admin')
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="w-8 h-8 border-2 border-ink-200 border-t-ink-900 rounded-full animate-spin" />
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-2xl font-bold text-ink-950">
            {isEditing ? 'Edit article' : 'New article'}
          </h1>
          <p className="text-sm text-ink-500 mt-0.5">
            {isEditing ? 'Update your content and save.' : 'Write something worth reading.'}
          </p>
        </div>
        <Link to="/admin" className="btn-secondary text-sm">
          ← Back
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-100 text-red-700 rounded-lg px-4 py-3 text-sm mb-6">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main editor */}
        <div className="lg:col-span-2 space-y-5">
          <div className="card p-5 sm:p-6 space-y-5">
            <div>
              <label className="label" htmlFor="title">Title</label>
              <input
                id="title"
                type="text"
                value={form.title}
                onChange={(e) => update('title', e.target.value)}
                className="input text-lg font-medium"
                placeholder="An attention-grabbing headline"
              />
            </div>

            <div>
              <label className="label" htmlFor="slug">URL slug</label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-ink-400 hidden sm:inline">/article/</span>
                <input
                  id="slug"
                  type="text"
                  value={form.slug}
                  onChange={(e) => update('slug', e.target.value)}
                  className="input"
                  placeholder="my-article"
                />
              </div>
            </div>

            <div>
              <label className="label" htmlFor="excerpt">Excerpt</label>
              <textarea
                id="excerpt"
                value={form.excerpt}
                onChange={(e) => update('excerpt', e.target.value)}
                className="input resize-none"
                rows={2}
                placeholder="A short summary shown in article lists (optional)"
              />
            </div>

            <div>
              <label className="label" htmlFor="cover">Cover image URL</label>
              <input
                id="cover"
                type="url"
                value={form.cover_image_url}
                onChange={(e) => update('cover_image_url', e.target.value)}
                className="input"
                placeholder="https://images.pexels.com/..."
              />
              {form.cover_image_url && (
                <div className="mt-3 aspect-[16/9] overflow-hidden rounded-lg bg-ink-100">
                  <img
                    src={form.cover_image_url}
                    alt="Cover preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      ;(e.target as HTMLImageElement).style.display = 'none'
                    }}
                  />
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="label mb-0" htmlFor="content">Content (Markdown)</label>
                <button
                  type="button"
                  onClick={() => setShowPreview((v) => !v)}
                  className="text-xs font-medium text-ink-500 hover:text-ink-900 transition-colors"
                >
                  {showPreview ? 'Edit' : 'Preview'}
                </button>
              </div>
              {showPreview ? (
                <div className="prose-article font-serif min-h-[300px] rounded-lg border border-ink-200 bg-white px-4 py-3">
                  {form.content ? (
                    <ReactMarkdown>{form.content}</ReactMarkdown>
                  ) : (
                    <p className="text-ink-400">Nothing to preview yet.</p>
                  )}
                </div>
              ) : (
                <textarea
                  id="content"
                  value={form.content}
                  onChange={(e) => update('content', e.target.value)}
                  className="input font-mono text-sm resize-y min-h-[300px] leading-relaxed"
                  placeholder={'# Heading\n\nStart writing in Markdown...\n\n- Use lists\n- **Bold** and *italic*\n- [Links](https://example.com)'}
                />
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-5">
          <div className="card p-5">
            <h3 className="text-sm font-semibold text-ink-900 mb-4">Publish</h3>
            <div className="space-y-3">
              <div>
                <span className="label">Current status</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 text-xs font-medium rounded-full px-2.5 py-1 ${
                      form.status === 'published'
                        ? 'text-green-700 bg-green-50 border border-green-100'
                        : 'text-ink-600 bg-ink-100 border border-ink-200'
                    }`}
                  >
                    <span
                      className={`w-1.5 h-1.5 rounded-full ${
                        form.status === 'published' ? 'bg-green-500' : 'bg-ink-400'
                      }`}
                    />
                    {form.status === 'published' ? 'Published' : 'Draft'}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <button
                  onClick={() => handleSave(false)}
                  disabled={saving}
                  className="btn-secondary w-full"
                >
                  {saving ? 'Saving…' : 'Save as draft'}
                </button>
                <button
                  onClick={() => handleSave(true)}
                  disabled={saving}
                  className="btn-primary w-full"
                >
                  {saving ? 'Publishing…' : form.status === 'published' ? 'Update & publish' : 'Publish'}
                </button>
              </div>
            </div>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-ink-900 mb-3">Reading stats</h3>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-ink-500">Word count</dt>
                <dd className="font-medium text-ink-900">
                  {form.content.trim() ? form.content.trim().split(/\s+/).length : 0}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-ink-500">Reading time</dt>
                <dd className="font-medium text-ink-900">
                  {form.content.trim() ? readingTime(form.content) : '—'}
                </dd>
              </div>
            </dl>
          </div>

          <div className="card p-5">
            <h3 className="text-sm font-semibold text-ink-900 mb-2">Markdown tips</h3>
            <ul className="text-xs text-ink-500 space-y-1.5 leading-relaxed">
              <li><code className="bg-ink-100 px-1 rounded"># Heading</code> — section titles</li>
              <li><code className="bg-ink-100 px-1 rounded">**bold**</code>, <code className="bg-ink-100 px-1 rounded">*italic*</code></li>
              <li><code className="bg-ink-100 px-1 rounded">- item</code> — bullet lists</li>
              <li><code className="bg-ink-100 px-1 rounded">[text](url)</code> — links</li>
              <li><code className="bg-ink-100 px-1 rounded">{'>'} quote</code> — blockquotes</li>
            </ul>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
