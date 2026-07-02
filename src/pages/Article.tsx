import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import ReactMarkdown from 'react-markdown'
import { supabase, type Post } from '../lib/supabase'
import { formatDate, readingTime } from '../lib/utils'

export default function Article() {
  const { slug } = useParams<{ slug: string }>()
  const [post, setPost] = useState<Post | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!slug) return
    setLoading(true)
    setError(null)
    supabase
      .from('posts')
      .select('*')
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          setError(error.message)
        } else if (!data) {
          setError('Article not found')
        } else {
          setPost(data as Post)
        }
        setLoading(false)
      })
  }, [slug])

  if (loading) {
    return (
      <div className="max-w-3xl mx-auto px-5 py-24">
        <div className="w-8 h-8 border-2 border-ink-200 border-t-ink-900 rounded-full animate-spin" />
      </div>
    )
  }

  if (error || !post) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 text-center">
        <h1 className="font-serif text-3xl font-bold text-ink-950 mb-3">
          {error === 'Article not found' ? 'Article not found' : 'Something went wrong'}
        </h1>
        <p className="text-ink-600 mb-8">
          {error === 'Article not found'
            ? 'This article may have been removed or is no longer published.'
            : error}
        </p>
        <Link to="/" className="btn-primary">Back to all articles</Link>
      </div>
    )
  }

  return (
    <article className="max-w-3xl mx-auto px-5 sm:px-8 py-10 sm:py-16">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-500 hover:text-ink-900 transition-colors mb-8"
      >
        <span aria-hidden>←</span> All articles
      </Link>

      <header className="mb-10">
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-ink-950 leading-[1.1] mb-5">
          {post.title}
        </h1>
        {post.excerpt && (
          <p className="text-xl text-ink-600 leading-relaxed mb-6 font-serif">
            {post.excerpt}
          </p>
        )}
        <div className="flex items-center gap-3 text-sm text-ink-500">
          <span>{formatDate(post.published_at)}</span>
          <span aria-hidden>·</span>
          <span>{readingTime(post.content)}</span>
        </div>
      </header>

      {post.cover_image_url && (
        <div className="aspect-[16/9] overflow-hidden rounded-2xl bg-ink-100 mb-10">
          <img
            src={post.cover_image_url}
            alt={post.title}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      <div className="prose-article font-serif">
        <ReactMarkdown>{post.content}</ReactMarkdown>
      </div>

      <hr className="border-ink-100 my-12" />

      <Link to="/" className="btn-secondary">Read more articles</Link>
    </article>
  )
}
