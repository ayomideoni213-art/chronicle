/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef, FormEvent } from 'react';
import { Calendar, Clock, Heart, Bookmark, Share2, ArrowLeft, Send, MessageSquare, AlertTriangle, ShieldAlert, Pin, Check } from 'lucide-react';
import { Post, Comment, UserRole } from '../types';

interface ArticleViewProps {
  postId: string;
  onNavigate: (view: string, arg?: string) => void;
  currentUser: any;
  isVisitorMode: boolean;
  onBookmarkPost: (postId: string) => void;
}

export default function ArticleView({
  postId,
  onNavigate,
  currentUser,
  isVisitorMode,
  onBookmarkPost,
}: ArticleViewProps) {
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [relatedPosts, setRelatedPosts] = useState<Post[]>([]);
  const [following, setFollowing] = useState(false);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);

  // New Comment/Reply Inputs
  const [newCommentContent, setNewCommentContent] = useState('');
  const [replyingToId, setReplyingToId] = useState<string | null>(null);
  const [replyContent, setReplyContent] = useState('');
  const [copied, setCopied] = useState(false);

  // Fetch Post and Comments
  useEffect(() => {
    fetchPostData();
    // Scroll to top on load
    window.scrollTo({ top: 0, behavior: 'instant' as any });
  }, [postId]);

  // Track reading scroll progress
  useEffect(() => {
    const handleScroll = () => {
      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress((window.scrollY / totalHeight) * 100);
      }
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const fetchPostData = async () => {
    try {
      const headers: any = {};
      if (currentUser && !isVisitorMode) {
        headers['authorization'] = currentUser.id;
      }

      // 1. Fetch Post
      const postRes = await fetch(`/api/posts/${postId}`, { headers });
      const postData = await postRes.json();
      setPost(postData);

      // 2. Fetch Comments
      const commRes = await fetch(`/api/posts/${postData.id}/comments`);
      const commData = await commRes.json();
      setComments(commData);

      // 3. Fetch Interaction status
      const interRes = await fetch(`/api/posts/${postData.id}/interaction`, { headers });
      const interData = await interRes.json();
      setLiked(interData.liked);
      setBookmarked(interData.bookmarked);

      // 4. Fetch Following Status
      const followRes = await fetch(`/api/users/${postData.authorId}/following-status`, { headers });
      const followData = await followRes.json();
      setFollowing(followData.followed);

      // 5. Fetch Related posts (same category, sorted by date)
      const relatedRes = await fetch(`/api/posts?category=${postData.category}`);
      const relatedData = await relatedRes.json();
      setRelatedPosts(relatedData.filter((p: Post) => p.id !== postData.id).slice(0, 2));

    } catch (err) {
      console.error("Error fetching article reading context:", err);
    }
  };

  const handleLikeToggle = async () => {
    if (isVisitorMode || !currentUser) {
      alert("Sign-in is required to like publications.");
      return;
    }
    try {
      const res = await fetch(`/api/posts/${post?.id}/like`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': currentUser.id,
        },
      });
      const data = await res.json();
      setLiked(data.liked);
      if (post) {
        setPost({ ...post, likesCount: data.likesCount });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleBookmarkToggle = async () => {
    if (isVisitorMode || !currentUser) {
      alert("Sign-in is required to bookmark articles.");
      return;
    }
    try {
      const res = await fetch(`/api/posts/${post?.id}/bookmark`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': currentUser.id,
        },
      });
      const data = await res.json();
      setBookmarked(data.bookmarked);
      onBookmarkPost(post!.id);
    } catch (err) {
      console.error(err);
    }
  };

  const handleFollowToggle = async () => {
    if (isVisitorMode || !currentUser) {
      alert("Sign-in is required to follow contributors.");
      return;
    }
    try {
      const res = await fetch(`/api/users/${post?.authorId}/follow`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': currentUser.id,
        },
      });
      const data = await res.json();
      setFollowing(data.followed);
      if (post) {
        // Optimistically reload authors follow count if visible
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!newCommentContent.trim()) return;

    try {
      const res = await fetch(`/api/posts/${post?.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': currentUser.id,
        },
        body: JSON.stringify({ content: newCommentContent }),
      });
      if (res.ok) {
        setNewCommentContent('');
        const freshRes = await fetch(`/api/posts/${post?.id}/comments`);
        const freshData = await freshRes.json();
        setComments(freshData);
        if (post) setPost({ ...post, commentsCount: post.commentsCount + 1 });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handlePostReply = async (commentId: string) => {
    if (!replyContent.trim()) return;

    try {
      const res = await fetch(`/api/posts/${post?.id}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': currentUser.id,
        },
        body: JSON.stringify({ content: replyContent, parentId: commentId }),
      });
      if (res.ok) {
        setReplyContent('');
        setReplyingToId(null);
        const freshRes = await fetch(`/api/posts/${post?.id}/comments`);
        const freshData = await freshRes.json();
        setComments(freshData);
        if (post) setPost({ ...post, commentsCount: post.commentsCount + 1 });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleLikeComment = async (commentId: string) => {
    try {
      const res = await fetch(`/api/comments/${commentId}/like`, { method: 'POST' });
      if (res.ok) {
        const freshRes = await fetch(`/api/posts/${post?.id}/comments`);
        const freshData = await freshRes.json();
        setComments(freshData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReportComment = async (commentId: string) => {
    const reason = prompt("Why are you reporting this comment? (e.g. Off-topic, Harassment, Spam)");
    if (!reason) return;

    try {
      const res = await fetch(`/api/comments/${commentId}/report`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': currentUser?.id || 'visitor',
        },
        body: JSON.stringify({ reason }),
      });
      if (res.ok) {
        alert("Thank you! Editors have flagged this comment in the moderation board.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!confirm("Are you sure you want to delete this comment?")) return;

    try {
      // Deletion action mediated by report resolver in backend or directly
      const res = await fetch(`/api/admin/reports/comment-delete-mock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ commentId }),
      });
      // Simple reload of posts database for demonstration
      fetchPostData();
    } catch (err) {
      console.error(err);
    }
  };

  const copyLinkToClipboard = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!post) {
    return (
      <div className="flex h-96 items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-charcoal-900" />
      </div>
    );
  }

  // Recursive Comment Node Component
  const CommentNode = ({ c, depth = 0 }: { c: Comment; depth: number; key?: string }) => {
    const isOwner = currentUser && currentUser.id === c.authorId;
    const isStaff = currentUser && (currentUser.role === UserRole.EDITOR || currentUser.role === UserRole.ADMIN);

    return (
      <div className={`flex flex-col gap-3 py-4 ${depth > 0 ? 'border-l border-charcoal-50 pl-5 dark:border-charcoal-800' : 'border-b border-charcoal-50 last:border-0 dark:border-charcoal-800/60'}`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <img
              src={c.authorAvatar}
              alt={c.authorName}
              className="w-7 h-7 rounded-full object-cover border border-charcoal-50"
            />
            <div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-charcoal-900 dark:text-white leading-none">
                  {c.authorName}
                </span>
                {c.authorRole && c.authorRole !== UserRole.USER && (
                  <span className="text-[8px] font-mono uppercase bg-charcoal-50 border px-1.5 py-0.5 rounded text-charcoal-400 dark:bg-charcoal-800 dark:border-charcoal-700/60">
                    {c.authorRole}
                  </span>
                )}
                {c.isPinned && (
                  <span className="text-[8px] font-mono text-amber-500 flex items-center gap-0.5">
                    <Pin className="w-2.5 h-2.5" /> Pinned
                  </span>
                )}
              </div>
              <span className="text-[9px] text-charcoal-300 dark:text-charcoal-500 font-mono">
                {new Date(c.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleLikeComment(c.id)}
              className="text-[10px] text-charcoal-400 hover:text-charcoal-900 dark:hover:text-white flex items-center gap-1 cursor-pointer font-medium"
            >
              <Heart className="w-3 h-3" /> {c.likesCount || 0}
            </button>
            <button
              onClick={() => handleReportComment(c.id)}
              className="text-[10px] text-charcoal-300 hover:text-amber-600 cursor-pointer"
              title="Report comment as spam"
            >
              <AlertTriangle className="w-3 h-3" />
            </button>
          </div>
        </div>

        <p className="text-xs text-charcoal-600 dark:text-charcoal-300 leading-relaxed pl-9.5">
          {c.content}
        </p>

        {/* Action bar for comments */}
        <div className="flex items-center gap-4 pl-9.5">
          {!isVisitorMode && currentUser && (
            <button
              onClick={() => setReplyingToId(replyingToId === c.id ? null : c.id)}
              className="text-[10px] font-semibold text-charcoal-400 hover:text-charcoal-900 dark:hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <MessageSquare className="w-3 h-3" /> Reply
            </button>
          )}
        </div>

        {/* Active Inline Reply box */}
        {replyingToId === c.id && (
          <div className="pl-9.5 mt-2 flex gap-2 animate-in slide-in-from-top-2 duration-100">
            <input
              type="text"
              placeholder={`Reply to ${c.authorName}...`}
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              className="flex-1 bg-charcoal-50 border border-charcoal-100 rounded-lg p-2 text-xs focus:outline-none focus:bg-white dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white"
            />
            <button
              onClick={() => handlePostReply(c.id)}
              className="bg-indigo-600 text-white dark:bg-indigo-500 px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors"
            >
              Post
            </button>
          </div>
        )}

        {/* Render child replies recursively */}
        {c.replies && c.replies.map((reply) => (
          <CommentNode key={reply.id} c={reply} depth={depth + 1} />
        ))}
      </div>
    );
  };

  return (
    <div className="relative min-h-screen select-none pb-20">
      
      {/* Scroll-Progress Indicator bar */}
      <div
        className="fixed top-16 left-0 h-1 bg-indigo-600 z-50 transition-all duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        
        {/* Top bar return */}
        <div className="flex items-center justify-between mb-8">
          <button
            onClick={() => onNavigate('home')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal-400 hover:text-charcoal-900 dark:hover:text-white cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Articles
          </button>
          
          <div className="flex items-center gap-3">
            <button
              onClick={handleBookmarkToggle}
              className={`p-2 rounded-lg border text-xs cursor-pointer transition-all ${
                bookmarked
                  ? 'bg-indigo-600 border-indigo-600 text-white dark:bg-indigo-500 dark:text-white dark:border-indigo-500'
                  : 'border-charcoal-100 hover:bg-charcoal-50 text-charcoal-400 dark:border-charcoal-800'
              }`}
            >
              <Bookmark className="w-4 h-4" />
            </button>
            <button
              onClick={copyLinkToClipboard}
              className="p-2 rounded-lg border border-charcoal-100 hover:bg-charcoal-50 text-charcoal-400 dark:border-charcoal-800 cursor-pointer text-xs"
              title="Copy link"
            >
              {copied ? <Check className="w-4 h-4 text-green-600" /> : <Share2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Editorial Title Block */}
        <div className="text-center mb-10 max-w-2xl mx-auto">
          <span className="inline-block px-3 py-1 bg-indigo-600 text-white text-[9px] font-bold uppercase tracking-wider rounded-full mb-4">
            {post.category}
          </span>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight text-charcoal-900 dark:text-white mb-6 leading-tight">
            {post.title}
          </h1>

          <div className="flex items-center justify-center gap-6 text-xs text-charcoal-400 font-mono uppercase dark:text-charcoal-500">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(post.publishedAt || post.createdAt).toLocaleDateString(undefined, {
                month: 'short',
                day: 'numeric',
                year: 'numeric',
              })}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5" />
              {post.readTime} min read
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-red-500" />
              {post.likesCount} likes
            </span>
          </div>
        </div>

        {/* Full-bleed Cover Image with caption */}
        <div className="mb-12 rounded-2xl overflow-hidden border border-charcoal-100 shadow-md dark:border-charcoal-800/60">
          <img src={post.coverImage} alt={post.title} className="w-full h-[350px] sm:h-[450px] object-cover" />
        </div>

        {/* Reading Article Body */}
        <div className="max-w-prose mx-auto mb-16">
          {/* Simple custom markdown style formatter */}
          <div className="prose prose-neutral dark:prose-invert max-w-none text-charcoal-800 dark:text-charcoal-200 text-base sm:text-lg leading-relaxed space-y-6">
            {post.content.split('\n\n').map((paragraph, index) => {
              if (paragraph.startsWith('## ')) {
                return (
                  <h2 key={index} className="text-xl sm:text-2xl font-display font-bold text-charcoal-900 dark:text-white pt-6 pb-2 border-b border-charcoal-50 dark:border-charcoal-800">
                    {paragraph.substring(3)}
                  </h2>
                );
              }
              if (paragraph.startsWith('### ')) {
                return (
                  <h3 key={index} className="text-lg font-display font-bold text-charcoal-900 dark:text-white pt-4 pb-1">
                    {paragraph.substring(4)}
                  </h3>
                );
              }
              if (paragraph.startsWith('* ')) {
                return (
                  <ul key={index} className="list-disc list-inside space-y-2 pl-4 text-sm font-sans text-charcoal-600 dark:text-charcoal-300">
                    {paragraph.split('\n').map((li, i) => (
                      <li key={i}>{li.substring(2)}</li>
                    ))}
                  </ul>
                );
              }
              if (paragraph.startsWith('```')) {
                const lines = paragraph.split('\n');
                const codeLines = lines.slice(1, -1).join('\n');
                return (
                  <pre key={index} className="bg-charcoal-900 text-charcoal-50 dark:bg-black p-4 rounded-xl font-mono text-xs overflow-x-auto border border-charcoal-800 leading-relaxed shadow-inner">
                    <code>{codeLines}</code>
                  </pre>
                );
              }
              return (
                <p key={index} className="font-sans font-light">
                  {paragraph}
                </p>
              );
            })}
          </div>

          {/* Social interaction footer */}
          <div className="flex items-center justify-between border-y border-charcoal-100 dark:border-charcoal-800 py-6 mt-12 mb-10 select-none">
            <div className="flex items-center gap-4">
              <button
                onClick={handleLikeToggle}
                className={`flex items-center gap-1.5 text-xs font-semibold px-4 py-2 rounded-xl border cursor-pointer transition-all ${
                  liked
                    ? 'bg-red-50 border-red-200 text-red-600 dark:bg-red-950/20 dark:border-red-900'
                    : 'border-charcoal-100 text-charcoal-400 hover:text-charcoal-900 dark:border-charcoal-800 hover:bg-charcoal-50'
                }`}
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-red-500 text-red-500' : ''}`} />
                <span>{liked ? 'Liked Post' : 'Like'} ({post.likesCount})</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 text-xs text-charcoal-400">
              <span>Share:</span>
              <button onClick={copyLinkToClipboard} className="p-1.5 rounded hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 text-charcoal-900 dark:text-white font-medium cursor-pointer">
                {copied ? "Link Copied!" : "Copy Link"}
              </button>
            </div>
          </div>

          {/* Contributor Profile Bio card */}
          <div className="bg-charcoal-50/50 rounded-2xl border border-charcoal-100 p-6 dark:bg-charcoal-900/30 dark:border-charcoal-800/60 flex flex-col sm:flex-row gap-5 items-center">
            <img
              src={post.authorAvatar}
              alt={post.authorName}
              className="w-16 h-16 rounded-full object-cover border-2 border-white dark:border-charcoal-800 shadow-sm"
            />
            <div className="flex-1 text-center sm:text-left">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                <div>
                  <h4 className="text-sm font-bold text-charcoal-900 dark:text-white leading-tight">
                    {post.authorName}
                  </h4>
                  <p className="text-[10px] text-charcoal-400 font-mono">Contributor Author</p>
                </div>

                <button
                  onClick={handleFollowToggle}
                  className={`text-[10px] font-semibold px-3 py-1 rounded-lg border cursor-pointer transition-all ${
                    following
                      ? 'bg-charcoal-900 border-charcoal-900 text-white dark:bg-white dark:text-charcoal-900'
                      : 'border-charcoal-200 text-charcoal-700 hover:bg-charcoal-100 dark:border-charcoal-700 dark:text-charcoal-300'
                  }`}
                >
                  {following ? 'Following Contributor' : 'Follow Author'}
                </button>
              </div>

              <p className="text-xs text-charcoal-400 dark:text-charcoal-400 leading-normal mb-1">
                Deep software systems developer and editorial contributor. Writing about frontend architecture optimizations.
              </p>
            </div>
          </div>
        </div>

        {/* Related Posts Section */}
        {relatedPosts.length > 0 && (
          <div className="border-t border-charcoal-100 dark:border-charcoal-800 pt-10 mb-12 select-none">
            <h3 className="text-sm font-semibold font-mono uppercase tracking-widest text-charcoal-400 dark:text-charcoal-500 mb-6">
              Read Next — Related in {post.category}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {relatedPosts.map((rp) => (
                <div
                  key={rp.id}
                  onClick={() => onNavigate('article', rp.id)}
                  className="group flex flex-col gap-3 cursor-pointer p-4 rounded-xl border border-charcoal-100 dark:border-charcoal-800 bg-white dark:bg-charcoal-900/20 hover:shadow-md transition-all"
                >
                  <img src={rp.coverImage} alt={rp.title} className="w-full h-32 object-cover rounded-lg" />
                  <div className="text-[10px] font-mono text-charcoal-300 dark:text-charcoal-500">
                    {rp.readTime} min read
                  </div>
                  <h4 className="text-sm font-bold text-charcoal-900 dark:text-white group-hover:text-charcoal-500 line-clamp-2">
                    {rp.title}
                  </h4>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Interactive Nested Comments Block */}
        <div className="border-t border-charcoal-100 dark:border-charcoal-800 pt-10 select-none">
          <div className="flex items-center gap-2 mb-6">
            <MessageSquare className="w-5 h-5 text-charcoal-900 dark:text-white" />
            <h3 className="text-lg font-display font-bold text-charcoal-900 dark:text-white">
              Discussion Thread ({post.commentsCount})
            </h3>
          </div>

          {/* New Comment Textarea */}
          {!isVisitorMode && currentUser ? (
            <form onSubmit={handlePostComment} className="flex gap-4 items-start mb-8 bg-charcoal-50/50 p-4 rounded-2xl border border-charcoal-100/60 dark:bg-charcoal-900/30 dark:border-charcoal-800/60">
              <img
                src={currentUser.avatar}
                alt={currentUser.name}
                className="w-8 h-8 rounded-full object-cover border"
              />
              <div className="flex-1 flex flex-col gap-3">
                <textarea
                  rows={3}
                  required
                  placeholder="Share your thoughts on Sarah's analysis..."
                  value={newCommentContent}
                  onChange={(e) => setNewCommentContent(e.target.value)}
                  className="w-full bg-white border border-charcoal-100 rounded-xl p-3 text-xs text-charcoal-900 placeholder-charcoal-400 focus:outline-none focus:border-charcoal-900 dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white"
                />
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-charcoal-400 leading-normal">
                    Comment as <strong className="font-semibold text-charcoal-900 dark:text-white">{currentUser.name}</strong>
                  </span>
                  <button
                    type="submit"
                    className="bg-indigo-600 text-white dark:bg-indigo-500 text-xs font-semibold px-4 py-2 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 cursor-pointer flex items-center gap-1 shadow-sm transition-colors"
                  >
                    <Send className="w-3 h-3" /> Post Comment
                  </button>
                </div>
              </div>
            </form>
          ) : (
            <div className="text-center py-6 border rounded-2xl bg-charcoal-50/30 dark:bg-charcoal-900/10 mb-8 border-charcoal-100 dark:border-charcoal-800">
              <p className="text-xs text-charcoal-400 dark:text-charcoal-500 mb-2">
                Sign in to join the discussion thread.
              </p>
              <button
                onClick={() => onNavigate('reader-dashboard')}
                className="text-xs bg-indigo-600 text-white dark:bg-indigo-500 font-semibold px-4 py-1.5 rounded-lg hover:bg-indigo-700 dark:hover:bg-indigo-600 transition-colors"
              >
                Log In
              </button>
            </div>
          )}

          {/* Comment Tree Nodes Render */}
          <div className="space-y-1">
            {comments.length === 0 ? (
              <p className="text-center py-10 text-xs text-charcoal-400 dark:text-charcoal-500">
                Be the first to share your thoughts. Leave a comment!
              </p>
            ) : (
              comments.map((c) => <CommentNode key={c.id} c={c} depth={0} />)
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
