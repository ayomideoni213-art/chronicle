/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { Layers, AlertTriangle, Pin, Trash2, CheckCircle, XCircle, ArrowRight, BookOpen, Layers2, ShieldAlert } from 'lucide-react';
import { Post, Comment, Category, User } from '../types';

interface EditorDashboardProps {
  currentUser: User;
  onNavigate: (view: string, arg?: string) => void;
  posts: Post[];
  categories: Category[];
  onApprovePost: (postId: string) => void;
  onRejectPost: (postId: string, feedback: string) => void;
  onTogglePinPost: (postId: string) => void;
  onAddCategory: (name: string) => void;
}

export default function EditorDashboard({
  currentUser,
  onNavigate,
  posts,
  categories,
  onApprovePost,
  onRejectPost,
  onTogglePinPost,
  onAddCategory,
}: EditorDashboardProps) {
  const [activeTab, setActiveTab] = useState<'reviews' | 'pins' | 'categories' | 'moderation'>('reviews');
  const [pendingPosts, setPendingPosts] = useState<Post[]>([]);
  const [commentReports, setCommentReports] = useState<any[]>([]);
  const [newCatName, setNewCatName] = useState('');

  // Rejection note
  const [rejectionPostId, setRejectionPostId] = useState<string | null>(null);
  const [rejectionFeedback, setRejectionFeedback] = useState('');

  useEffect(() => {
    fetchEditorData();
  }, [posts]);

  const fetchEditorData = async () => {
    // 1. Pending Posts
    setPendingPosts(posts.filter((p) => p.status === 'pending'));

    // 2. Fetch Comment report flags
    try {
      const res = await fetch('/api/admin/reports');
      const data = await res.json();
      setCommentReports(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectAction = (postId: string) => {
    if (!rejectionFeedback.trim()) {
      alert("Please specify the revision feedback before rejecting.");
      return;
    }
    onRejectPost(postId, rejectionFeedback);
    setRejectionPostId(null);
    setRejectionFeedback('');
  };

  const handleDismissReport = async (reportId: string) => {
    try {
      const res = await fetch(`/api/admin/reports/${reportId}/dismiss`, { method: 'POST' });
      if (res.ok) {
        fetchEditorData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteReportedComment = async (commentId: string) => {
    if (!confirm("Are you sure you want to delete this reported comment? This will purge it from the thread.")) return;

    try {
      const res = await fetch('/api/admin/reports/comment-delete-mock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId }),
      });
      if (res.ok) {
        fetchEditorData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateCategory = (e: FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    onAddCategory(newCatName);
    setNewCatName('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 select-none">
      
      {/* Page Title */}
      <div className="border-b border-charcoal-100 dark:border-charcoal-800 pb-5 mb-8">
        <h2 className="text-xl font-display font-bold text-charcoal-900 dark:text-white flex items-center gap-2">
          <Layers className="w-5 h-5 text-amber-500" />
          <span>Editor & Moderation Console</span>
        </h2>
        <p className="text-xs text-charcoal-400 dark:text-charcoal-400 mt-0.5">
          Moderate pending review queues, pinned editorial columns, reported comments, and categories.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Drawer Menu column */}
        <div className="space-y-1">
          <button
            onClick={() => setActiveTab('reviews')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'reviews'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 shadow'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Pending Review Queue ({pendingPosts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('pins')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'pins'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 shadow'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <Pin className="w-4 h-4" />
            <span>Pinned Editorials ({posts.filter(p => p.isPinned).length})</span>
          </button>

          <button
            onClick={() => setActiveTab('categories')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'categories'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 shadow'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <Layers2 className="w-4 h-4" />
            <span>Publication Categories</span>
          </button>

          <button
            onClick={() => setActiveTab('moderation')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'moderation'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 shadow'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            <span>Flagged Commentary ({commentReports.length})</span>
          </button>
        </div>

        {/* Right content display column */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* A. Pending review approvals queue */}
          {activeTab === 'reviews' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white uppercase tracking-wider font-mono">
                Pending Peer Reviews queue
              </h3>

              {pendingPosts.length === 0 ? (
                <div className="text-center py-12 bg-white border border-charcoal-100 dark:bg-charcoal-900/20 dark:border-charcoal-800/60 rounded-2xl">
                  <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="text-xs text-charcoal-400">All pending submissions have been cleared!</p>
                </div>
              ) : (
                pendingPosts.map((p) => (
                  <div key={p.id} className="bg-white p-5 rounded-xl border border-charcoal-100 dark:bg-charcoal-900/30 dark:border-charcoal-800/60 space-y-4 shadow-sm">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-charcoal-50 dark:border-charcoal-800 pb-2.5">
                      <div>
                        <span className="text-[9px] font-mono uppercase bg-charcoal-50 px-1.5 py-0.5 rounded text-charcoal-400 dark:bg-charcoal-800 font-semibold">
                          {p.category}
                        </span>
                        <h4 className="text-sm font-bold text-charcoal-900 dark:text-white mt-1 leading-tight">
                          {p.title}
                        </h4>
                        <p className="text-[10px] text-charcoal-400 font-mono mt-0.5">
                          Written by Contributor Author: {p.authorName}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => onApprovePost(p.id)}
                          className="px-3 py-1.5 bg-green-900 text-white dark:bg-green-600 hover:opacity-90 text-xs font-semibold rounded-lg cursor-pointer flex items-center gap-1 shadow"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Approve
                        </button>
                        <button
                          onClick={() => setRejectionPostId(p.id)}
                          className="px-3 py-1.5 bg-red-50 text-red-700 hover:bg-red-100 border border-red-200 text-xs font-semibold rounded-lg cursor-pointer flex items-center gap-1"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject / Request Revision
                        </button>
                      </div>
                    </div>

                    {/* Content Preview */}
                    <p className="text-xs text-charcoal-400 dark:text-charcoal-400 leading-relaxed italic">
                      &quot;{p.summary}&quot;
                    </p>

                    {/* Rejection input Drawer */}
                    {rejectionPostId === p.id && (
                      <div className="bg-red-50/50 rounded-lg p-3 border border-red-100 dark:bg-red-950/20 dark:border-red-900/40 space-y-3">
                        <label className="block text-[10px] font-mono text-red-700 dark:text-red-400 uppercase">
                          Editor notes / requested revision guidelines
                        </label>
                        <input
                          type="text"
                          required
                          placeholder="e.g. Please add more real-world code examples to support your conclusion..."
                          value={rejectionFeedback}
                          onChange={(e) => setRejectionFeedback(e.target.value)}
                          className="w-full bg-white border border-red-200 rounded-lg p-2.5 text-xs text-charcoal-900 focus:outline-none"
                        />
                        <div className="flex justify-end gap-2">
                          <button
                            onClick={() => setRejectionPostId(null)}
                            className="text-[10px] text-charcoal-400"
                          >
                            Cancel
                          </button>
                          <button
                            onClick={() => handleRejectAction(p.id)}
                            className="px-3 py-1 bg-red-600 text-white text-[10px] font-semibold rounded"
                          >
                            Send Revision Request
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}

          {/* B. Pin Columns Management */}
          {activeTab === 'pins' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white uppercase tracking-wider font-mono">
                Featured Editorial Pins Manager
              </h3>
              <div className="bg-white rounded-xl border border-charcoal-100 dark:bg-charcoal-900/40 dark:border-charcoal-800 shadow-sm divide-y divide-charcoal-50 dark:divide-charcoal-800/60">
                {posts.map((p) => (
                  <div key={p.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <h4 className="text-sm font-semibold text-charcoal-900 dark:text-white truncate">
                        {p.title}
                      </h4>
                      <p className="text-[10px] text-charcoal-400 font-mono mt-0.5">
                        Author: {p.authorName} • Category: {p.category}
                      </p>
                    </div>

                    <button
                      onClick={() => onTogglePinPost(p.id)}
                      className={`px-3 py-1 text-[10px] font-semibold border rounded-lg cursor-pointer transition-all flex items-center gap-1 ${
                        p.isPinned
                          ? 'bg-amber-50 border-amber-200 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900'
                          : 'border-charcoal-100 hover:bg-charcoal-50 text-charcoal-400'
                      }`}
                    >
                      <Pin className="w-3.5 h-3.5" />
                      <span>{p.isPinned ? 'Editorial Pinned' : 'Pin Editorial'}</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* C. Category Creator Panel */}
          {activeTab === 'categories' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white uppercase tracking-wider font-mono">
                System Publication Categories
              </h3>

              <form onSubmit={handleCreateCategory} className="bg-white border border-charcoal-100 dark:bg-charcoal-900/40 dark:border-charcoal-800 rounded-xl p-4 flex gap-2 items-center shadow-sm">
                <input
                  type="text"
                  required
                  placeholder="e.g. Infrastructure, UI/UX, Web Dev..."
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  className="flex-1 bg-charcoal-50 border border-charcoal-100 rounded-lg p-2 text-xs focus:outline-none dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white"
                />
                <button
                  type="submit"
                  className="bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 font-semibold px-4 py-2 rounded-lg text-xs cursor-pointer shadow"
                >
                  Create Category
                </button>
              </form>

              <div className="bg-white rounded-xl border border-charcoal-100 dark:bg-charcoal-900/40 dark:border-charcoal-800 shadow-sm p-4">
                <div className="flex flex-wrap gap-2">
                  {categories.map((c) => (
                    <div
                      key={c.id}
                      className="px-3 py-1.5 rounded-full border border-charcoal-100 bg-charcoal-50/50 text-xs font-semibold text-charcoal-700 dark:border-charcoal-800 dark:bg-charcoal-800/50 dark:text-charcoal-300 capitalize flex items-center gap-1.5"
                    >
                      <span>{c.name}</span>
                      <span className="text-[10px] font-mono text-charcoal-400">({c.postCount} posts)</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* D. Reported Flagged commentary */}
          {activeTab === 'moderation' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white uppercase tracking-wider font-mono">
                Flagged commentary & Content moderation
              </h3>

              {commentReports.length === 0 ? (
                <div className="text-center py-12 bg-white border border-charcoal-100 dark:bg-charcoal-900/20 dark:border-charcoal-800/60 rounded-2xl">
                  <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                  <p className="text-xs text-charcoal-400">All commentary moderation cues are clear.</p>
                </div>
              ) : (
                commentReports.map((rep) => (
                  <div key={rep.id} className="bg-white p-5 rounded-xl border border-charcoal-100 dark:bg-charcoal-900/30 dark:border-charcoal-800/60 space-y-4 shadow-sm">
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[9px] font-mono uppercase bg-red-50 text-red-700 border border-red-200 px-1.5 py-0.5 rounded font-bold dark:bg-red-950/20 dark:text-red-400 dark:border-red-900">
                            Flagged Reason: {rep.reason}
                          </span>
                        </div>
                        <p className="text-[10px] text-charcoal-400 mt-1">
                          Comment ID: <strong className="font-mono">{rep.commentId}</strong> • Reported by Reader
                        </p>
                      </div>

                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDismissReport(rep.id)}
                          className="px-2.5 py-1 hover:bg-charcoal-50 text-charcoal-400 hover:text-charcoal-900 text-xs font-semibold rounded-lg cursor-pointer"
                        >
                          Dismiss Flag
                        </button>
                        <button
                          onClick={() => handleDeleteReportedComment(rep.commentId)}
                          className="px-2.5 py-1 bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-semibold rounded-lg cursor-pointer flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Purge Comment
                        </button>
                      </div>
                    </div>

                    <div className="bg-charcoal-50/50 rounded-lg p-3 dark:bg-charcoal-800/40 border text-xs text-charcoal-700 dark:text-charcoal-300 leading-normal">
                      &quot;{rep.content}&quot;
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
