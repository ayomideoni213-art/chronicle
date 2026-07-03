/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { User, UserRole, Post, Category, Notification } from './types';

// Component Imports
import Header from './components/Header';
import BlogListing from './components/BlogListing';
import ArticleView from './components/ArticleView';
import RichTextEditor from './components/RichTextEditor';
import UserDashboard from './components/UserDashboard';
import AuthorDashboard from './components/AuthorDashboard';
import EditorDashboard from './components/EditorDashboard';
import AdminDashboard from './components/AdminDashboard';
import RoleSwitcher from './components/RoleSwitcher';

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [isVisitorMode, setIsVisitorMode] = useState(false);
  const [activeView, setActiveView] = useState<string>('home');
  const [viewArg, setViewArg] = useState<string>('');

  // Articles & Categories Lists
  const [posts, setPosts] = useState<Post[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Theme settings
  const [darkMode, setDarkMode] = useState(() => {
    return document.documentElement.classList.contains('dark') || 
           localStorage.getItem('theme') === 'dark';
  });

  // Load Seeded state on mount
  useEffect(() => {
    fetchSeededData();
  }, []);

  // Sync dark class on change
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [darkMode]);

  const fetchSeededData = async () => {
    try {
      // 1. Fetch Categories
      const catRes = await fetch('/api/categories');
      const catData = await catRes.json();
      setCategories(catData);

      // 2. Fetch Users list
      const userRes = await fetch('/api/users');
      const userData = await userRes.json();
      setAllUsers(userData);

      // Set Eleanor Vance (Admin) as the default logged in user on first-load
      const defaultUser = userData.find((u: User) => u.role === UserRole.ADMIN) || userData[0];
      setCurrentUser(defaultUser);

      // 3. Fetch Posts
      const postRes = await fetch('/api/posts');
      const postData = await postRes.json();
      setPosts(postData);

      // 4. Fetch initial Notifications for Eleanor
      const notRes = await fetch('/api/notifications', {
        headers: { 'authorization': defaultUser.id },
      });
      const notData = await notRes.json();
      setNotifications(notData);

    } catch (err) {
      console.error("Error loading seeded content databases:", err);
    }
  };

  const handleSwitchUser = async (userId: string, isVisitor: boolean) => {
    setIsVisitorMode(isVisitor);
    if (isVisitor) {
      setCurrentUser(null);
      setNotifications([]);
      setActiveView('home');
    } else {
      try {
        const res = await fetch(`/api/auth/switch-role`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ userId }),
        });
        const data = await res.json();
        setCurrentUser(data.user);

        // Fetch notifications for the selected user
        const notRes = await fetch('/api/notifications', {
          headers: { 'authorization': data.user.id },
        });
        const notData = await notRes.json();
        setNotifications(notData);

        // Reset dashboard views based on switched roles
        if (activeView.includes('dashboard') || activeView === 'cms') {
          if (data.user.role === UserRole.ADMIN) setActiveView('admin-dashboard');
          else if (data.user.role === UserRole.EDITOR) setActiveView('editor-dashboard');
          else if (data.user.role === UserRole.AUTHOR) setActiveView('author-dashboard');
          else setActiveView('reader-dashboard');
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const handleNavigate = (view: string, arg?: string) => {
    setActiveView(view);
    if (arg) {
      setViewArg(arg);
    } else {
      setViewArg('');
    }
  };

  const handleBookmarkPost = (postId: string) => {
    // Optimistic bookmarks local reload from server state
    fetch('/api/posts')
      .then(res => res.json())
      .then(setPosts);
  };

  const handleApprovePost = async (postId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/admin/posts/${postId}/approve`, {
        method: 'POST',
        headers: { 'authorization': currentUser.id },
      });
      if (res.ok) {
        // Reload posts list
        const postRes = await fetch('/api/posts');
        const postData = await postRes.json();
        setPosts(postData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectPost = async (postId: string, feedback: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/admin/posts/${postId}/reject`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': currentUser.id,
        },
        body: JSON.stringify({ feedback }),
      });
      if (res.ok) {
        const postRes = await fetch('/api/posts');
        const postData = await postRes.json();
        setPosts(postData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleTogglePinPost = async (postId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/admin/posts/${postId}/pin`, {
        method: 'POST',
        headers: { 'authorization': currentUser.id },
      });
      if (res.ok) {
        const postRes = await fetch('/api/posts');
        const postData = await postRes.json();
        setPosts(postData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddCategory = async (name: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': currentUser.id,
        },
        body: JSON.stringify({ name }),
      });
      if (res.ok) {
        const catRes = await fetch('/api/categories');
        const catData = await catRes.json();
        setCategories(catData);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateUserRole = async (userId: string, role: UserRole) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'authorization': currentUser.id,
        },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        // Reload system users list
        const userRes = await fetch('/api/users');
        const userData = await userRes.json();
        setAllUsers(userData);

        // If updated user is Eleanor Vance (current user), synchronize role state
        if (currentUser.id === userId) {
          setCurrentUser({ ...currentUser, role });
        }
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkNotificationAsRead = async (id: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/notifications/${id}/read`, {
        method: 'POST',
        headers: { 'authorization': currentUser.id },
      });
      if (res.ok) {
        setNotifications((prev) =>
          prev.map((n) => (n.id === id ? { ...n, read: true } : n))
        );
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleMarkAllNotificationsAsRead = async () => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/notifications/read-all`, {
        method: 'POST',
        headers: { 'authorization': currentUser.id },
      });
      if (res.ok) {
        setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!confirm("Are you sure you want to delete this publication?")) return;
    try {
      const res = await fetch(`/api/posts/${postId}`, {
        method: 'DELETE',
        headers: { 'authorization': currentUser?.id || '' },
      });
      if (res.ok) {
        setPosts((prev) => prev.filter((p) => p.id !== postId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditPost = (postId: string) => {
    handleNavigate('cms', postId);
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'article':
        return (
          <ArticleView
            postId={viewArg}
            onNavigate={handleNavigate}
            currentUser={currentUser}
            isVisitorMode={isVisitorMode}
            onBookmarkPost={handleBookmarkPost}
          />
        );
      case 'cms':
        return currentUser ? (
          <RichTextEditor
            currentUser={currentUser}
            categories={categories}
            editingPostId={viewArg}
            onPostSaved={() => {
              setActiveView('home');
              // Reload posts
              fetch('/api/posts').then(res => res.json()).then(setPosts);
            }}
            onNavigate={handleNavigate}
          />
        ) : (
          <div className="text-center py-20 text-charcoal-400">Please sign in to write.</div>
        );
      case 'reader-dashboard':
        return currentUser ? (
          <UserDashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
            posts={posts}
          />
        ) : (
          <div className="text-center py-20 text-charcoal-400">Please sign in to view.</div>
        );
      case 'author-dashboard':
        return currentUser ? (
          <AuthorDashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
            posts={posts}
            onDeletePost={handleDeletePost}
            onEditPost={handleEditPost}
          />
        ) : (
          <div className="text-center py-20 text-charcoal-400">Please sign in to view.</div>
        );
      case 'editor-dashboard':
        return currentUser ? (
          <EditorDashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
            posts={posts}
            categories={categories}
            onApprovePost={handleApprovePost}
            onRejectPost={handleRejectPost}
            onTogglePinPost={handleTogglePinPost}
            onAddCategory={handleAddCategory}
          />
        ) : (
          <div className="text-center py-20 text-charcoal-400">Please sign in to view.</div>
        );
      case 'admin-dashboard':
        return currentUser ? (
          <AdminDashboard
            currentUser={currentUser}
            onNavigate={handleNavigate}
            allUsers={allUsers}
            onUpdateUserRole={handleUpdateUserRole}
          />
        ) : (
          <div className="text-center py-20 text-charcoal-400">Please sign in to view.</div>
        );
      case 'home':
      default:
        return (
          <BlogListing
            posts={posts}
            categories={categories}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onNavigate={handleNavigate}
            currentUser={currentUser}
            isVisitorMode={isVisitorMode}
            onBookmarkPost={handleBookmarkPost}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-white text-charcoal-900 dark:bg-charcoal-950 dark:text-charcoal-100 font-sans transition-colors duration-200 selection:bg-amber-500/30 selection:text-amber-900">
      
      {/* Dynamic Header */}
      <Header
        currentUser={currentUser}
        isVisitorMode={isVisitorMode}
        onNavigate={handleNavigate}
        activeView={activeView}
        notifications={notifications}
        onMarkNotificationAsRead={handleMarkNotificationAsRead}
        onMarkAllNotificationsAsRead={handleMarkAllNotificationsAsRead}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
      />

      {/* Main View Area */}
      <main className="pb-16">{renderActiveView()}</main>

      {/* Floating RBAC Sandbox Control switcher */}
      <RoleSwitcher
        currentUser={currentUser}
        allUsers={allUsers}
        onSwitchUser={handleSwitchUser}
        isVisitorMode={isVisitorMode}
      />
    </div>
  );
}
