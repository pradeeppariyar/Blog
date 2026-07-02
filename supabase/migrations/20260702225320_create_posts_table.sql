/*
# Create posts table for content publishing platform

1. New Tables
- `posts`
  - `id` (uuid, primary key)
  - `title` (text, not null) — article headline
  - `slug` (text, unique, not null) — URL-friendly identifier for public reading
  - `excerpt` (text) — short summary shown in article lists
  - `content` (text, not null) — full article body (markdown)
  - `cover_image_url` (text) — optional hero image URL
  - `status` (text, not null, default 'draft') — 'draft' or 'published'
  - `author_id` (uuid, not null, defaults to authenticated user) — owner / writer
  - `published_at` (timestamptz) — when the article went live (null for drafts)
  - `created_at` (timestamptz, default now())
  - `updated_at` (timestamptz, default now())
2. Security
- Enable RLS on `posts`.
- Public (anon + authenticated) can SELECT only published posts.
- Authenticated authors can SELECT, INSERT, UPDATE, DELETE their own posts (any status).
- This supports a public reader (no login) plus an admin panel (login required).
3. Indexes
- Unique index on `slug` for fast lookups and URL routing.
- Index on `status` and `published_at` for efficient listing of published posts.
*/

CREATE TABLE IF NOT EXISTS posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  slug text UNIQUE NOT NULL,
  excerpt text,
  content text NOT NULL,
  cover_image_url text,
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  author_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  published_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE posts ENABLE ROW LEVEL SECURITY;

-- Public can read published posts
DROP POLICY IF EXISTS "public_read_published_posts" ON posts;
CREATE POLICY "public_read_published_posts" ON posts FOR SELECT
  TO anon, authenticated
  USING (status = 'published');

-- Authors can read their own posts (any status, including drafts)
DROP POLICY IF EXISTS "author_read_own_posts" ON posts;
CREATE POLICY "author_read_own_posts" ON posts FOR SELECT
  TO authenticated
  USING (auth.uid() = author_id);

-- Authors can insert their own posts
DROP POLICY IF EXISTS "author_insert_own_posts" ON posts;
CREATE POLICY "author_insert_own_posts" ON posts FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = author_id);

-- Authors can update their own posts
DROP POLICY IF EXISTS "author_update_own_posts" ON posts;
CREATE POLICY "author_update_own_posts" ON posts FOR UPDATE
  TO authenticated
  USING (auth.uid() = author_id)
  WITH CHECK (auth.uid() = author_id);

-- Authors can delete their own posts
DROP POLICY IF EXISTS "author_delete_own_posts" ON posts;
CREATE POLICY "author_delete_own_posts" ON posts FOR DELETE
  TO authenticated
  USING (auth.uid() = author_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_posts_status_published_at ON posts (status, published_at DESC);
CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_slug ON posts (slug);

-- Auto-update updated_at on row change
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS posts_set_updated_at ON posts;
CREATE TRIGGER posts_set_updated_at
  BEFORE UPDATE ON posts
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();
