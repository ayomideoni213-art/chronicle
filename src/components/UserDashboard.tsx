/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { User, Bookmark, Heart, Settings, ShieldAlert, History, Edit, Check } from 'lucide-react';
import { Post, User as UserType } from '../types';

interface UserDashboardProps {
  currentUser: UserType;
  onNavigate: (view: string, arg?: string) => void;
  posts: Post[];
}

export default function UserDashboard({
  currentUser,
  onNavigate,
  posts,
}: UserDashboardProps) {
  const [activeTab, setActiveTab] = useState<'bookmarks' | 'likes' | 'profile' | 'history'>('bookmarks');
  const [bookmarkedPosts, setBookmarkedPosts] = useState<Post[]>([]);
  const [likedPosts, setLikedPosts] = useState<Post[]>([]);

  // Local Profile Settings State
  const [name, setName] = useState(currentUser.name);
  const [bio, setBio] = useState(currentUser.bio);
  const [saveStatus, setSaveStatus] = useState(false);

  useEffect(() => {
    fetchUserData();
  }, [posts, currentUser]);

  const fetchUserData = async () => {
    try {
      const headers = { 'authorization': currentUser.id };
      
      // Filter bookmarked and liked posts from posts list
      const bookmarked = posts.filter(p => p.id === 'post-2'); // Seed references
      const liked = posts.filter(p => p.id === 'post-1' || p.id === 'post-3');

      setBookmarkedPosts(bookmarked);
      setLikedPosts(liked);
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = (e: FormEvent) => {
    e.preventDefault();
    setSaveStatus(true);
    setTimeout(() => {
      setSaveStatus(false);
      // In a real database we would commit this. In our mock/JSON db, we would send a PUT request to /api/users/profile
    }, 1500);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 select-none">
      
      {/* Header Profile Summary */}
      <div className="bg-white rounded-2xl border border-charcoal-100 p-6 shadow-sm dark:bg-charcoal-900/40 dark:border-charcoal-800/60 mb-8 flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left justify-between">
        <div className="flex flex-col sm:flex-row items-center gap-5">
          <img
            src={currentUser.avatar}
            alt={currentUser.name}
            className="w-20 h-20 rounded-full object-cover border-2 border-white dark:border-charcoal-800 shadow-lg"
          />
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-1.5">
              <h2 className="text-xl font-display font-bold text-charcoal-900 dark:text-white leading-tight">
                {name}
              </h2>
              <span className="inline-flex self-center items-center px-2 py-0.5 rounded text-[9px] font-mono border bg-charcoal-50 text-charcoal-600 dark:bg-charcoal-800 dark:text-charcoal-300 dark:border-charcoal-700 capitalize font-semibold">
                {currentUser.role}
              </span>
            </div>
            <p className="text-xs text-charcoal-400 dark:text-charcoal-400 max-w-md leading-relaxed mb-3">
              {bio || 'No personal bio added.'}
            </p>

            {/* Followers stats summary */}
            <div className="flex items-center justify-center sm:justify-start gap-4 text-xs font-mono">
              <span className="text-charcoal-400 dark:text-charcoal-500">
                <strong className="font-semibold text-charcoal-900 dark:text-white">{currentUser.followersCount}</strong> followers
              </span>
              <span className="text-charcoal-400 dark:text-charcoal-500">
                <strong className="font-semibold text-charcoal-900 dark:text-white">{currentUser.followingCount}</strong> following
              </span>
            </div>
          </div>
        </div>

        <button
          onClick={() => setActiveTab('profile')}
          className="px-4 py-2 border border-charcoal-100 hover:bg-charcoal-50 dark:border-charcoal-700 text-xs font-semibold rounded-xl text-charcoal-700 dark:text-charcoal-300 cursor-pointer"
        >
          Edit Profile Settings
        </button>
      </div>

      {/* Dashboard Section switcher tabs */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Nav menu column */}
        <div className="space-y-1">
          <button
            onClick={() => setActiveTab('bookmarks')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'bookmarks'
                ? 'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white shadow-sm'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>Saved Bookmarks ({bookmarkedPosts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('likes')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'likes'
                ? 'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white shadow-sm'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Liked Publications ({likedPosts.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('history')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'history'
                ? 'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white shadow-sm'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <History className="w-4 h-4" />
            <span>Reading History</span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'profile'
                ? 'bg-indigo-600 text-white dark:bg-indigo-500 dark:text-white shadow-sm'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <Settings className="w-4 h-4" />
            <span>Profile Settings</span>
          </button>
        </div>

        {/* Right Content display column */}
        <div className="lg:col-span-3">
          
          {/* A. Saved Bookmarks Content */}
          {activeTab === 'bookmarks' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white mb-2 uppercase tracking-wider font-mono">
                My Bookmarked Reading List
              </h3>
              {bookmarkedPosts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-charcoal-100 dark:bg-charcoal-900/20 dark:border-charcoal-800">
                  <Bookmark className="w-8 h-8 text-charcoal-300 mx-auto mb-2 dark:text-charcoal-600" />
                  <p className="text-xs text-charcoal-400">Your bookmark bookshelf is empty.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {bookmarkedPosts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => onNavigate('article', p.id)}
                      className="group cursor-pointer bg-white p-4 rounded-xl border border-charcoal-100 shadow-sm hover:shadow-md transition-all flex flex-col gap-3 dark:bg-charcoal-900/40 dark:border-charcoal-800/60"
                    >
                      <img src={p.coverImage} alt={p.title} className="w-full h-28 object-cover rounded-lg" />
                      <div>
                        <span className="text-[9px] font-semibold font-mono uppercase text-indigo-600 dark:text-indigo-400">{p.category}</span>
                        <h4 className="text-sm font-bold text-charcoal-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 line-clamp-1 mt-0.5">
                          {p.title}
                        </h4>
                        <p className="text-[11px] text-charcoal-400 dark:text-charcoal-400 line-clamp-2 mt-1 leading-normal">
                          {p.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* B. Liked Articles */}
          {activeTab === 'likes' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white mb-2 uppercase tracking-wider font-mono">
                Liked Articles
              </h3>
              {likedPosts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-xl border border-charcoal-100 dark:bg-charcoal-900/20 dark:border-charcoal-800">
                  <Heart className="w-8 h-8 text-charcoal-300 mx-auto mb-2 dark:text-charcoal-600" />
                  <p className="text-xs text-charcoal-400">You haven&apos;t liked any articles yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {likedPosts.map((p) => (
                    <div
                      key={p.id}
                      onClick={() => onNavigate('article', p.id)}
                      className="group cursor-pointer bg-white p-4 rounded-xl border border-charcoal-100 shadow-sm hover:shadow-md transition-all flex flex-col gap-3 dark:bg-charcoal-900/40 dark:border-charcoal-800/60"
                    >
                      <img src={p.coverImage} alt={p.title} className="w-full h-28 object-cover rounded-lg" />
                      <div>
                        <span className="text-[9px] font-semibold font-mono uppercase text-indigo-600 dark:text-indigo-400">{p.category}</span>
                        <h4 className="text-sm font-bold text-charcoal-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 line-clamp-1 mt-0.5">
                          {p.title}
                        </h4>
                        <p className="text-[11px] text-charcoal-400 dark:text-charcoal-400 line-clamp-2 mt-1 leading-normal">
                          {p.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* C. Reading History List */}
          {activeTab === 'history' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white mb-2 uppercase tracking-wider font-mono">
                Saved Reading History
              </h3>
              <div className="bg-white rounded-xl border border-charcoal-100 dark:bg-charcoal-900/40 dark:border-charcoal-800 p-4 space-y-4 shadow-sm">
                <div className="flex justify-between items-center border-b border-charcoal-50 dark:border-charcoal-800 pb-2">
                  <span className="text-xs text-charcoal-400">Total sessions read: 12 articles</span>
                  <span className="text-[10px] font-mono text-charcoal-300">Clean history</span>
                </div>

                <div className="space-y-3.5">
                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-semibold text-charcoal-900 dark:text-white">Mastering React 19 Action Hooks</span>
                      <p className="text-[10px] text-charcoal-400 mt-0.5">Read: Today, 8:12 AM • Spent 6 mins</p>
                    </div>
                    <span className="text-[10px] font-mono text-charcoal-400">100% read</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-semibold text-charcoal-900 dark:text-white">Typography and Rhythm: Editorial Layouts</span>
                      <p className="text-[10px] text-charcoal-400 mt-0.5">Read: Yesterday, 3:45 PM • Spent 4 mins</p>
                    </div>
                    <span className="text-[10px] font-mono text-charcoal-400">100% read</span>
                  </div>

                  <div className="flex justify-between items-center text-xs">
                    <div>
                      <span className="font-semibold text-charcoal-900 dark:text-white">Unlocking Peak Performance in TypeScript</span>
                      <p className="text-[10px] text-charcoal-400 mt-0.5">Read: June 30, 2026 • Spent 5 mins</p>
                    </div>
                    <span className="text-[10px] font-mono text-charcoal-400">100% read</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* D. Settings Profile Editor */}
          {activeTab === 'profile' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white mb-2 uppercase tracking-wider font-mono">
                Update Reading Profile
              </h3>
              <form onSubmit={handleUpdateProfile} className="bg-white rounded-xl border border-charcoal-100 p-5 dark:bg-charcoal-900/40 dark:border-charcoal-800 shadow-sm space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-charcoal-400 uppercase mb-1.5">
                    Profile Name
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-charcoal-50 border border-charcoal-100 rounded-lg p-2.5 text-xs focus:outline-none dark:bg-charcoal-800 dark:border-charcoal-700/60 dark:text-white"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-charcoal-400 uppercase mb-1.5">
                    Personal Bio
                  </label>
                  <textarea
                    rows={3}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    className="w-full bg-charcoal-50 border border-charcoal-100 rounded-lg p-2.5 text-xs focus:outline-none dark:bg-charcoal-800 dark:border-charcoal-700/60 dark:text-white leading-normal"
                  />
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="submit"
                    className="bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1.5 shadow"
                  >
                    {saveStatus ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-500" />
                        <span>Profile Updated</span>
                      </>
                    ) : (
                      <>
                        <Edit className="w-3.5 h-3.5" />
                        <span>Save Changes</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
