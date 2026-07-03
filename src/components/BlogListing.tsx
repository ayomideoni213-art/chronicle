/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { Calendar, Clock, Bookmark, ArrowRight, User, Tag, Mail, Sparkles, AlertCircle } from 'lucide-react';
import { Post, Category } from '../types';

interface BlogListingProps {
  posts: Post[];
  categories: Category[];
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onNavigate: (view: string, arg?: string) => void;
  currentUser: any;
  isVisitorMode: boolean;
  onBookmarkPost: (postId: string) => void;
}

export default function BlogListing({
  posts,
  categories,
  searchQuery,
  onSearchChange,
  onNavigate,
  currentUser,
  isVisitorMode,
  onBookmarkPost,
}: BlogListingProps) {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [email, setEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string }>({
    type: 'idle',
    message: '',
  });

  // Unique list of tags from active posts
  const allTags = Array.from(new Set(posts.flatMap((p) => p.tags))).slice(0, 10);

  // Filter posts
  const filteredPosts = posts.filter((post) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      post.category.toLowerCase() === selectedCategory.toLowerCase();
    const matchesTag = !selectedTag || post.tags.includes(selectedTag);
    const matchesSearch =
      !searchQuery ||
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.content.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesCategory && matchesTag && matchesSearch;
  });

  // Extract featured post
  const featuredPost = filteredPosts.find((p) => p.isFeatured) || filteredPosts[0];
  const otherPosts = filteredPosts.filter((p) => p.id !== featuredPost?.id);

  const handleNewsletterSubscribe = async (e: FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setNewsletterStatus({ type: 'error', message: 'Please provide a valid email.' });
      return;
    }

    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      setNewsletterStatus({ type: 'success', message: data.message || 'Successfully subscribed!' });
      setEmail('');
    } catch (err) {
      setNewsletterStatus({ type: 'error', message: 'Failed to subscribe. Please try again.' });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 select-none">
      
      {/* Category Tabs & Quick Filter bar */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between border-b border-charcoal-100 dark:border-charcoal-800 pb-5 mb-8">
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => { setSelectedCategory('All'); setSelectedTag(null); }}
            className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${
              selectedCategory === 'All'
                ? 'bg-indigo-600 text-white dark:bg-indigo-500 shadow-sm'
                : 'bg-charcoal-50 hover:bg-charcoal-100 text-charcoal-600 dark:bg-charcoal-800/40 dark:text-charcoal-300 dark:hover:bg-charcoal-800/80'
            }`}
          >
            All Publications
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => { setSelectedCategory(cat.name); setSelectedTag(null); }}
              className={`px-4 py-1.5 rounded-full text-xs font-medium cursor-pointer transition-all ${
                selectedCategory.toLowerCase() === cat.name.toLowerCase()
                  ? 'bg-indigo-600 text-white dark:bg-indigo-500 shadow-sm'
                  : 'bg-charcoal-50 hover:bg-charcoal-100 text-charcoal-600 dark:bg-charcoal-800/40 dark:text-charcoal-300 dark:hover:bg-charcoal-800/80'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Popular Tags Filters */}
        {allTags.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto py-1">
            <span className="text-[10px] font-mono uppercase text-charcoal-400 dark:text-charcoal-500 flex items-center gap-1">
              <Tag className="w-3 h-3" /> Popular:
            </span>
            {allTags.map((t) => (
              <button
                key={t}
                onClick={() => setSelectedTag(selectedTag === t ? null : t)}
                className={`px-2.5 py-1 rounded text-[10px] font-mono tracking-wider transition-all cursor-pointer ${
                  selectedTag === t
                    ? 'bg-indigo-600 text-white font-medium'
                    : 'bg-charcoal-50 text-charcoal-500 hover:bg-charcoal-100 dark:bg-charcoal-800/40 dark:text-charcoal-400 dark:hover:bg-charcoal-800/80'
                }`}
              >
                #{t}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Search results notice */}
      {(searchQuery || selectedTag) && (
        <div className="mb-6 flex items-center justify-between bg-charcoal-50 dark:bg-charcoal-800/20 rounded-xl p-4 border border-charcoal-100/50 dark:border-charcoal-800/40">
          <p className="text-xs text-charcoal-600 dark:text-charcoal-300">
            Filtered by:{' '}
            {searchQuery && (
              <span className="font-semibold text-charcoal-900 dark:text-white mr-2">
                Search: &quot;{searchQuery}&quot;
              </span>
            )}
            {selectedTag && (
              <span className="font-semibold text-charcoal-900 dark:text-white">
                Tag: #{selectedTag}
              </span>
            )}
          </p>
          <button
            onClick={() => {
              onSearchChange('');
              setSelectedTag(null);
            }}
            className="text-xs text-charcoal-900 dark:text-white underline hover:opacity-80"
          >
            Clear Filters
          </button>
        </div>
      )}

      {/* Featured Card Row */}
      {featuredPost && selectedCategory === 'All' && !searchQuery && !selectedTag && (
        <div className="mb-12 group relative overflow-hidden rounded-2xl border border-charcoal-100 bg-white shadow-md dark:border-charcoal-800/60 dark:bg-charcoal-900/50 flex flex-col lg:flex-row gap-6 hover:shadow-xl transition-all duration-300">
          <div className="w-full lg:w-1/2 aspect-video lg:aspect-auto overflow-hidden relative min-h-[300px]">
            <img
              src={featuredPost.coverImage}
              alt={featuredPost.title}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-102"
            />
            {featuredPost.isPinned && (
              <span className="absolute top-4 left-4 bg-indigo-600 text-white text-[9px] font-mono px-2.5 py-1 rounded-full uppercase tracking-wider font-semibold shadow-sm">
                ★ Pinned Editorial
              </span>
            )}
          </div>
          <div className="w-full lg:w-1/2 p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-3 text-xs font-mono uppercase text-charcoal-400 dark:text-charcoal-500 mb-4">
                <span className="px-3 py-1 bg-indigo-600 text-white text-[9px] font-bold uppercase tracking-wider rounded-full">
                  {featuredPost.category}
                </span>
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {new Date(featuredPost.publishedAt || featuredPost.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {featuredPost.readTime} min read
                </span>
              </div>

              <h2
                onClick={() => onNavigate('article', featuredPost.id)}
                className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-charcoal-900 dark:text-white mb-4 hover:text-indigo-600 dark:hover:text-indigo-400 cursor-pointer transition-colors leading-tight"
              >
                {featuredPost.title}
              </h2>

              <p className="text-sm text-charcoal-400 dark:text-charcoal-300 mb-6 leading-relaxed line-clamp-3">
                {featuredPost.summary}
              </p>

              <div className="flex flex-wrap gap-1.5 mb-6">
                {featuredPost.tags.map((t) => (
                  <span
                    key={t}
                    className="text-[10px] font-mono bg-charcoal-50 text-charcoal-400 px-2 py-0.5 rounded dark:bg-charcoal-800/30 dark:text-charcoal-400"
                  >
                    #{t}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-charcoal-50 dark:border-charcoal-800 pt-4">
              <div className="flex items-center gap-3">
                <img
                  src={featuredPost.authorAvatar}
                  alt={featuredPost.authorName}
                  className="w-10 h-10 rounded-full object-cover border border-charcoal-100 dark:border-charcoal-700"
                />
                <div>
                  <div className="text-sm font-semibold text-charcoal-900 dark:text-white leading-tight">
                    {featuredPost.authorName}
                  </div>
                  <div className="text-xs text-charcoal-400 dark:text-charcoal-400">Contributor</div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => onBookmarkPost(featuredPost.id)}
                  className="p-2 rounded-lg text-charcoal-400 hover:text-charcoal-900 hover:bg-charcoal-50 dark:hover:text-white dark:hover:bg-charcoal-800/40 cursor-pointer"
                  title="Bookmark reading"
                >
                  <Bookmark className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onNavigate('article', featuredPost.id)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300 hover:translate-x-1 transition-all cursor-pointer"
                >
                  Read Article <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Feed Grid */}
      {filteredPosts.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-charcoal-100 rounded-2xl bg-white dark:border-charcoal-800 dark:bg-charcoal-900/20">
          <AlertCircle className="w-12 h-12 text-charcoal-300 mx-auto mb-4 dark:text-charcoal-600" />
          <h3 className="text-base font-bold text-charcoal-900 dark:text-white mb-1">
            No publications found
          </h3>
          <p className="text-xs text-charcoal-400 dark:text-charcoal-500 max-w-xs mx-auto mb-6">
            We couldn&apos;t find any articles matching your selected category, tags, or search parameters.
          </p>
          <button
            onClick={() => {
              setSelectedCategory('All');
              setSelectedTag(null);
              onSearchChange('');
            }}
            className="px-4 py-2 bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 text-xs font-semibold rounded-lg"
          >
            Clear Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {/* If selectedCategory or search has filtered out the featured post, we render all matching posts in grid */}
          {(selectedCategory !== 'All' || searchQuery || selectedTag ? filteredPosts : otherPosts).map((post) => (
            <article
              key={post.id}
              className="group flex flex-col justify-between bg-white dark:bg-charcoal-900/40 rounded-xl border border-charcoal-100 dark:border-charcoal-800/50 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 overflow-hidden"
            >
              <div className="cursor-pointer" onClick={() => onNavigate('article', post.id)}>
                <div className="aspect-video overflow-hidden relative">
                  <img
                    src={post.coverImage}
                    alt={post.title}
                    className="h-full w-full object-cover group-hover:scale-102 transition-transform duration-500"
                  />
                  {post.isPinned && (
                    <span className="absolute top-3 left-3 bg-charcoal-900/90 text-white dark:bg-white dark:text-charcoal-900 text-[9px] font-mono font-bold px-2 py-0.5 rounded uppercase tracking-wider">
                      Pinned
                    </span>
                  )}
                  <span className="absolute bottom-3 right-3 bg-white/95 dark:bg-charcoal-900/95 text-charcoal-900 dark:text-white text-[9px] font-mono px-2 py-0.5 rounded font-bold">
                    {post.readTime} min read
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-2 mb-3 text-[10px] font-mono text-charcoal-400 uppercase tracking-wider">
                    <span className="font-semibold text-indigo-600 dark:text-indigo-400 font-sans px-2 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950/20 text-[9px] uppercase tracking-wider">
                      {post.category}
                    </span>
                    <span>•</span>
                    <span>
                      {new Date(post.publishedAt || post.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <h3 className="text-base font-display font-bold text-charcoal-900 dark:text-white mb-2 leading-snug hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors line-clamp-2">
                    {post.title}
                  </h3>

                  <p className="text-xs text-charcoal-400 dark:text-charcoal-300 mb-4 line-clamp-2 leading-relaxed">
                    {post.summary}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-3 border-t border-charcoal-50 dark:border-charcoal-800/50 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <img
                    src={post.authorAvatar}
                    alt={post.authorName}
                    className="w-7 h-7 rounded-full object-cover border border-charcoal-100 dark:border-charcoal-700"
                  />
                  <span className="text-xs font-medium text-charcoal-900 dark:text-charcoal-300">
                    {post.authorName}
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    onClick={() => onBookmarkPost(post.id)}
                    className="p-1.5 rounded text-charcoal-400 hover:text-charcoal-900 dark:hover:text-white hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 cursor-pointer"
                    title="Bookmark"
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => onNavigate('article', post.id)}
                    className="p-1.5 rounded text-indigo-600 dark:text-indigo-400 font-bold text-xs cursor-pointer hover:underline"
                  >
                    Read
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Newsletter Signup Banner (Bottom) */}
      <div className="relative rounded-2xl border border-charcoal-100 bg-white overflow-hidden dark:border-charcoal-800/60 dark:bg-charcoal-900/60 p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-8 mb-12 shadow-sm">
        <div className="absolute top-0 right-0 -mr-6 -mt-6 w-32 h-32 bg-indigo-500/5 rounded-full blur-2xl" />
        <div className="absolute bottom-0 left-0 -ml-6 -mb-6 w-24 h-24 bg-indigo-600/5 rounded-full blur-2xl" />

        <div className="flex-1">
          <div className="inline-flex items-center gap-1 bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/40 text-indigo-700 dark:text-indigo-400 text-[10px] font-mono px-2.5 py-1 rounded-full mb-3 uppercase tracking-wider font-semibold">
            <Sparkles className="w-3 h-3" /> Chronicle Dispatch
          </div>
          <h3 className="text-xl sm:text-2xl font-display font-bold text-charcoal-900 dark:text-white mb-2 leading-tight">
            Stay ahead of the curve in engineering
          </h3>
          <p className="text-xs text-charcoal-400 dark:text-charcoal-400 max-w-md leading-relaxed">
            Join 4,000+ software architects, technical authors, and visual designers who receive our curated system deep dives every Wednesday. Zero spam.
          </p>
        </div>

        <div className="w-full md:w-auto max-w-sm flex-1">
          <form onSubmit={handleNewsletterSubscribe} className="flex gap-2 mb-2">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-charcoal-300 dark:text-charcoal-500" />
              <input
                type="email"
                required
                placeholder="you@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-charcoal-50 border border-charcoal-100 py-2.5 pl-9 pr-4 rounded-xl text-xs text-charcoal-900 placeholder-charcoal-400 focus:outline-none focus:bg-white dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white dark:placeholder-charcoal-500"
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white text-xs font-semibold px-5 py-2.5 rounded-xl hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-all shadow-sm cursor-pointer whitespace-nowrap"
            >
              Subscribe
            </button>
          </form>

          {newsletterStatus.type !== 'idle' && (
            <p
              className={`text-[10px] font-medium leading-relaxed ${
                newsletterStatus.type === 'success' ? 'text-green-600 dark:text-green-400' : 'text-red-500'
              }`}
            >
              {newsletterStatus.message}
            </p>
          )}
        </div>
      </div>

      {/* Testimonials or Site footer layout references */}
      <div className="text-center text-[10px] font-mono text-charcoal-300 dark:text-charcoal-600 border-t border-charcoal-100 dark:border-charcoal-800/60 pt-6">
        CHRONICLE • DEEP ESSAYS, SYSTEM DESIGN & CREATIVE DEVELOPMENT
      </div>
    </div>
  );
}
