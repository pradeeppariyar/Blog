import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase, type Post } from '../lib/supabase'
import { formatDate, readingTime } from '../lib/utils'

export default function Home() {
  const [posts, setPosts] = useState<Post[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    supabase
      .from('posts')
      .select('*')
      .eq('status', 'published')
      .order('published_at', { ascending: false })
      .then(({ data, error }) => {
        if (error) {
          setError(error.message)
        } else {
          setPosts(data ?? [])
        }
        setLoading(false)
      })
  }, [])

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-16">
        <div className="w-8 h-8 border-2 border-ink-200 border-t-ink-900 rounded-full animate-spin" />
      </div>
    )
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 text-center">
        <p className="text-red-600 mb-4">Something went wrong loading articles.</p>
        <p className="text-sm text-ink-500">{error}</p>
      </div>
    )
  }

  if (posts.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-24 text-center">
        <h1 className="font-serif text-4xl font-bold text-ink-950 mb-3">No articles yet</h1>
        <p className="text-ink-600 mb-8">
          Articles published from the admin panel will appear here.
        </p>
        <Link to="/admin" className="btn-primary">Go to admin</Link>
      </div>
    )
  }

  const [featured, ...rest] = posts

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
      {/* Hero */}
      <div className="mb-12 sm:mb-16">
        <h1 className="font-serif text-4xl sm:text-5xl font-bold text-ink-950 tracking-tight leading-[1.1] mb-3">
          Stories & ideas worth reading
        </h1>
        <p className="text-lg text-ink-600 max-w-xl">
          A small publication for thoughtful writing on the things that matter.
        </p>
      </div>

      {/* Featured */}
      <Link
        to={`/article/${featured.slug}`}
        className="group block mb-14"
      >
        <article className="card overflow-hidden hover:shadow-md transition-shadow duration-300">
          {featured.cover_image_url && (
            <div className="aspect-[16/9] sm:aspect-[2/1] overflow-hidden bg-ink-100">
              <img
                src={featured.cover_image_url}
                alt={featured.title}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
            </div>
          )}
          <div className="p-6 sm:p-10">
            <span className="text-xs font-semibold uppercase tracking-wider text-ink-500 mb-3">
              Featured
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-ink-950 leading-tight mb-3 group-hover:text-ink-700 transition-colors">
              {featured.title}
            </h2>
            {featured.excerpt && (
              <p className="text-ink-600 text-lg leading-relaxed mb-4 line-clamp-3">
                {featured.excerpt}
              </p>
            )}
            <div className="flex items-center gap-3 text-sm text-ink-500">
              <span>{formatDate(featured.published_at)}</span>
              <span aria-hidden>·</span>
              <span>{readingTime(featured.content)}</span>
            </div>
          </div>
        </article>
      </Link>

      {/* Grid */}
      {rest.length > 0 && (
        <>
          <h2 className="font-serif text-2xl font-semibold text-ink-950 mb-6">More articles</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {rest.map((post) => (
              <Link
                key={post.id}
                to={`/article/${post.slug}`}
                className="group block"
              >
                <article className="card overflow-hidden h-full hover:shadow-md transition-shadow duration-300">
                  {post.cover_image_url && (
                    <div className="aspect-[16/9] overflow-hidden bg-ink-100">
                      <img
                        src={post.cover_image_url}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <h3 className="font-serif text-xl font-semibold text-ink-950 leading-snug mb-2 group-hover:text-ink-700 transition-colors">
                      {post.title}
                    </h3>
                    {post.excerpt && (
                      <p className="text-ink-600 text-sm leading-relaxed mb-3 line-clamp-2">
                        {post.excerpt}
                      </p>
                    )}
                    <div className="flex items-center gap-3 text-xs text-ink-500">
                      <span>{formatDate(post.published_at)}</span>
                      <span aria-hidden>·</span>
                      <span>{readingTime(post.content)}</span>
                    </div>
                  </div>
                </article>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
