/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { PenTool, Eye, Heart, MessageSquare, Plus, Clock, FileText, CheckCircle, AlertCircle, Edit, Trash2 } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { User, Post, PostStatus } from '../types';

interface AuthorDashboardProps {
  currentUser: User;
  onNavigate: (view: string, arg?: string) => void;
  posts: Post[];
  onDeletePost: (postId: string) => void;
  onEditPost: (postId: string) => void;
}

export default function AuthorDashboard({
  currentUser,
  onNavigate,
  posts,
  onDeletePost,
  onEditPost,
}: AuthorDashboardProps) {
  const [authorPosts, setAuthorPosts] = useState<Post[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'published' | 'drafts' | 'pending'>('published');

  useEffect(() => {
    fetchAuthorData();
  }, [posts, currentUser]);

  const fetchAuthorData = async () => {
    // Filter posts authored by current logged-in author
    const filtered = posts.filter(p => p.authorId === currentUser.id);
    setAuthorPosts(filtered);

    // Calculate aggregated stats
    const totalViews = filtered.reduce((acc, p) => acc + p.views, 0);
    const totalLikes = filtered.reduce((acc, p) => acc + p.likesCount, 0);
    const totalComments = filtered.reduce((acc, p) => acc + p.commentsCount, 0);

    // Simulated Recharts data trends
    const viewsTrend = [
      { name: 'Mon', views: 240 },
      { name: 'Tue', views: 320 },
      { name: 'Wed', views: 580 },
      { name: 'Thu', views: 420 },
      { name: 'Fri', views: 900 },
      { name: 'Sat', views: 610 },
      { name: 'Sun', views: 850 },
    ];

    setStats({
      totalViews,
      totalLikes,
      totalComments,
      viewsTrend,
      partnerRevenue: totalViews * 0.002 // Simulated program
    });
  };

  const getStatusBadgeColor = (status: PostStatus) => {
    switch (status) {
      case 'published':
        return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-900/50';
      case 'pending':
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/50';
      case 'rejected':
        return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900/50';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700';
    }
  };

  const published = authorPosts.filter((p) => p.status === 'published');
  const drafts = authorPosts.filter((p) => p.status === 'draft');
  const pending = authorPosts.filter((p) => p.status === 'pending' || p.status === 'rejected');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 select-none">
      
      {/* Dashboard Top bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-charcoal-100 dark:border-charcoal-800 pb-5 mb-8">
        <div>
          <h2 className="text-xl font-display font-bold text-charcoal-900 dark:text-white">
            Author Console Dashboard
          </h2>
          <p className="text-xs text-charcoal-400 dark:text-charcoal-400 mt-0.5">
            Overview of your publications, reach, and Partner Program stats.
          </p>
        </div>

        <button
          onClick={() => onNavigate('cms')}
          className="bg-charcoal-900 hover:bg-charcoal-800 text-white dark:bg-white dark:text-charcoal-900 text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" /> Write New Article
        </button>
      </div>

      {/* Aggregate Stats Row */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-5 rounded-2xl border border-charcoal-100 dark:bg-charcoal-900/40 dark:border-charcoal-800/60 shadow-sm">
            <span className="text-[10px] font-mono text-charcoal-400 uppercase">Total Page Views</span>
            <div className="text-xl sm:text-2xl font-bold font-display text-charcoal-900 dark:text-white mt-1">
              {stats.totalViews}
            </div>
            <p className="text-[10px] text-green-600 mt-1">▲ 14% growth this week</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-charcoal-100 dark:bg-charcoal-900/40 dark:border-charcoal-800/60 shadow-sm">
            <span className="text-[10px] font-mono text-charcoal-400 uppercase">Total Likes Recieved</span>
            <div className="text-xl sm:text-2xl font-bold font-display text-charcoal-900 dark:text-white mt-1">
              {stats.totalLikes}
            </div>
            <p className="text-[10px] text-green-600 mt-1">▲ 8% from readers</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-charcoal-100 dark:bg-charcoal-900/40 dark:border-charcoal-800/60 shadow-sm">
            <span className="text-[10px] font-mono text-charcoal-400 uppercase">Comment Threads</span>
            <div className="text-xl sm:text-2xl font-bold font-display text-charcoal-900 dark:text-white mt-1">
              {stats.totalComments}
            </div>
            <p className="text-[10px] text-charcoal-400 dark:text-charcoal-500 mt-1">Active discussions</p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-charcoal-100 dark:bg-charcoal-900/40 dark:border-charcoal-800/60 shadow-sm">
            <span className="text-[10px] font-mono text-charcoal-400 uppercase">Partner Program Payouts</span>
            <div className="text-xl sm:text-2xl font-bold font-display text-green-600 dark:text-green-400 mt-1">
              ${stats.partnerRevenue.toFixed(2)}
            </div>
            <p className="text-[10px] text-charcoal-400 dark:text-charcoal-500 mt-1">Estimated balance</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Publications Lists with Tab headers */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-charcoal-100 shadow-sm dark:bg-charcoal-900/40 dark:border-charcoal-800/60 overflow-hidden">
            
            {/* Nav tabs header */}
            <div className="flex border-b border-charcoal-50 dark:border-charcoal-800 bg-charcoal-50/20 px-4 pt-3 gap-4">
              <button
                onClick={() => setActiveTab('published')}
                className={`pb-3 text-xs font-semibold cursor-pointer border-b-2 transition-all ${
                  activeTab === 'published'
                    ? 'border-charcoal-900 text-charcoal-900 dark:border-white dark:text-white'
                    : 'border-transparent text-charcoal-400 hover:text-charcoal-900'
                }`}
              >
                Published ({published.length})
              </button>
              <button
                onClick={() => setActiveTab('drafts')}
                className={`pb-3 text-xs font-semibold cursor-pointer border-b-2 transition-all ${
                  activeTab === 'drafts'
                    ? 'border-charcoal-900 text-charcoal-900 dark:border-white dark:text-white'
                    : 'border-transparent text-charcoal-400 hover:text-charcoal-900'
                }`}
              >
                My Drafts ({drafts.length})
              </button>
              <button
                onClick={() => setActiveTab('pending')}
                className={`pb-3 text-xs font-semibold cursor-pointer border-b-2 transition-all ${
                  activeTab === 'pending'
                    ? 'border-charcoal-900 text-charcoal-900 dark:border-white dark:text-white'
                    : 'border-transparent text-charcoal-400 hover:text-charcoal-900'
                }`}
              >
                Reviews & Revisions ({pending.length})
              </button>
            </div>

            {/* List entries */}
            <div className="p-4 divide-y divide-charcoal-50 dark:divide-charcoal-800/60">
              
              {/* Published articles list */}
              {activeTab === 'published' && (
                published.length === 0 ? (
                  <p className="text-center py-10 text-xs text-charcoal-400 italic">No articles published yet.</p>
                ) : (
                  published.map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 gap-4">
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-mono bg-charcoal-50 px-1.5 py-0.5 rounded text-charcoal-400 dark:bg-charcoal-800">
                          {p.category}
                        </span>
                        <h4 className="text-sm font-semibold text-charcoal-900 dark:text-white truncate mt-1">
                          {p.title}
                        </h4>
                        
                        {/* Stats mini bar */}
                        <div className="flex items-center gap-4 text-[10px] font-mono text-charcoal-400 mt-1.5">
                          <span className="flex items-center gap-0.5"><Eye className="w-3.5 h-3.5" /> {p.views}</span>
                          <span className="flex items-center gap-0.5"><Heart className="w-3.5 h-3.5" /> {p.likesCount}</span>
                          <span className="flex items-center gap-0.5"><MessageSquare className="w-3.5 h-3.5" /> {p.commentsCount}</span>
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => onNavigate('article', p.id)}
                          className="px-2.5 py-1 bg-charcoal-50 hover:bg-charcoal-100 text-[10px] font-semibold rounded-lg dark:bg-charcoal-800 dark:hover:bg-charcoal-700 text-charcoal-700 dark:text-charcoal-300"
                        >
                          View
                        </button>
                        <button
                          onClick={() => onEditPost(p.id)}
                          className="p-1.5 border hover:bg-charcoal-50 rounded-lg dark:border-charcoal-700 dark:hover:bg-charcoal-800 text-charcoal-400 hover:text-charcoal-900"
                          title="Edit article"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )
              )}

              {/* Drafts list */}
              {activeTab === 'drafts' && (
                drafts.length === 0 ? (
                  <p className="text-center py-10 text-xs text-charcoal-400 italic">No active drafts found.</p>
                ) : (
                  drafts.map((p) => (
                    <div key={p.id} className="flex items-center justify-between py-3.5 first:pt-0 last:pb-0 gap-4">
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-charcoal-900 dark:text-white truncate">
                          {p.title}
                        </h4>
                        <p className="text-[10px] text-charcoal-400 font-mono mt-0.5">
                          Created: {new Date(p.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => onEditPost(p.id)}
                          className="px-2.5 py-1 bg-amber-50 hover:bg-amber-100 text-[10px] font-semibold text-amber-700 border border-amber-200 rounded-lg"
                        >
                          Edit & Publish
                        </button>
                        <button
                          onClick={() => onDeletePost(p.id)}
                          className="p-1.5 border border-red-100 text-red-500 hover:bg-red-50 rounded-lg dark:border-red-950/20"
                          title="Delete draft"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )
              )}

              {/* Pending reviews and rejections */}
              {activeTab === 'pending' && (
                pending.length === 0 ? (
                  <p className="text-center py-10 text-xs text-charcoal-400 italic">No reviews pending currently.</p>
                ) : (
                  pending.map((p) => (
                    <div key={p.id} className="py-3.5 first:pt-0 last:pb-0 space-y-2">
                      <div className="flex items-center justify-between gap-4">
                        <div className="flex-1 min-w-0">
                          <h4 className="text-sm font-semibold text-charcoal-900 dark:text-white truncate">
                            {p.title}
                          </h4>
                          <p className="text-[10px] text-charcoal-400 font-mono mt-0.5">
                            Submitted: {new Date(p.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <span className={`px-2 py-0.5 rounded text-[10px] font-mono border capitalize ${getStatusBadgeColor(p.status)}`}>
                          {p.status}
                        </span>
                      </div>

                      {p.editorNotes && (
                        <div className="bg-red-50/50 rounded-lg border border-red-100 p-2.5 text-[11px] text-red-700 dark:bg-red-950/20 dark:border-red-900/40 dark:text-red-400 flex items-start gap-2">
                          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                          <div>
                            <strong className="font-semibold">Editor revision feedback:</strong>
                            <p className="mt-0.5 font-light leading-relaxed">&quot;{p.editorNotes}&quot;</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ))
                )
              )}

            </div>

          </div>
        </div>

        {/* Right 1 Column: Views Trend Recharts Visualizer */}
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-charcoal-100 p-5 shadow-sm dark:bg-charcoal-900/40 dark:border-charcoal-800/60">
            <h3 className="text-sm font-bold text-charcoal-900 dark:text-white mb-4 uppercase tracking-wider font-mono">
              Views Traffic Trend (7d)
            </h3>

            {stats && (
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={stats.viewsTrend}>
                    <defs>
                      <linearGradient id="viewsGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.2}/>
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="name" stroke="#888888" fontSize={10} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={{ fontSize: '11px', borderRadius: '8px' }} />
                    <Area type="monotone" dataKey="views" stroke="#3b82f6" strokeWidth={2} fillOpacity={1} fill="url(#viewsGrad)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
