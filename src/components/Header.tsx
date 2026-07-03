/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Search, Bell, Menu, X, PenTool, LayoutDashboard, Shield, Sparkles, BookOpen, LogOut, Moon, Sun } from 'lucide-react';
import { User, UserRole, Notification } from '../types';

interface HeaderProps {
  currentUser: User | null;
  isVisitorMode: boolean;
  onNavigate: (view: string, arg?: string) => void;
  activeView: string;
  notifications: Notification[];
  onMarkNotificationAsRead: (id: string) => void;
  onMarkAllNotificationsAsRead: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

export default function Header({
  currentUser,
  isVisitorMode,
  onNavigate,
  activeView,
  notifications,
  onMarkNotificationAsRead,
  onMarkAllNotificationsAsRead,
  searchQuery,
  onSearchChange,
  darkMode,
  onToggleDarkMode,
}: HeaderProps) {
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const unreadCount = notifications.filter(n => !n.read).length;

  const handleNotifyClick = (n: Notification) => {
    onMarkNotificationAsRead(n.id);
    setShowNotifications(false);
    if (n.link) {
      onNavigate('article', n.link);
    }
  };

  const getDashboardView = () => {
    if (isVisitorMode || !currentUser) return 'reader-dashboard';
    switch (currentUser.role) {
      case UserRole.ADMIN: return 'admin-dashboard';
      case UserRole.EDITOR: return 'editor-dashboard';
      case UserRole.AUTHOR: return 'author-dashboard';
      default: return 'reader-dashboard';
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-charcoal-100 bg-white/95 dark:bg-charcoal-900/95 backdrop-blur-md select-none transition-colors">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left: Brand Logo & Main Nav */}
        <div className="flex items-center gap-8">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 text-xl font-display font-bold tracking-tight text-charcoal-900 dark:text-white cursor-pointer"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-white dark:bg-indigo-500 transition-colors">
              <div className="w-3.5 h-3.5 bg-white rounded-sm"></div>
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">Chronicle</span>
          </button>

          {/* Desktop Nav Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
            <button
              onClick={() => onNavigate('home')}
              className={`cursor-pointer transition-colors ${activeView === 'home' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-charcoal-500 hover:text-indigo-600 dark:text-charcoal-400 dark:hover:text-indigo-400'}`}
            >
              Articles
            </button>
            {!isVisitorMode && currentUser && (
              <>
                <button
                  onClick={() => onNavigate(getDashboardView())}
                  className={`flex items-center gap-1.5 cursor-pointer transition-colors ${activeView.includes('dashboard') ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-charcoal-500 hover:text-indigo-600 dark:text-charcoal-400 dark:hover:text-indigo-400'}`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </button>
                {(currentUser.role === UserRole.AUTHOR || currentUser.role === UserRole.EDITOR || currentUser.role === UserRole.ADMIN) && (
                  <button
                    onClick={() => onNavigate('cms')}
                    className={`flex items-center gap-1.5 cursor-pointer transition-colors ${activeView === 'cms' ? 'text-indigo-600 dark:text-indigo-400 font-semibold' : 'text-charcoal-500 hover:text-indigo-600 dark:text-charcoal-400 dark:hover:text-indigo-400'}`}
                  >
                    <PenTool className="w-4 h-4" />
                    <span>Write</span>
                  </button>
                )}
              </>
            )}
          </nav>
        </div>

        {/* Center/Right Search */}
        <div className="hidden sm:flex flex-1 max-w-xs mx-4">
          <div className="relative w-full">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-300 dark:text-charcoal-500">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Search articles, tags..."
              value={searchQuery}
              onChange={(e) => {
                onSearchChange(e.target.value);
                if (activeView !== 'home') onNavigate('home');
              }}
              className="block w-full rounded-full border border-charcoal-100 bg-charcoal-50/50 py-1.5 pl-9 pr-4 text-xs text-charcoal-900 placeholder-charcoal-400 focus:border-charcoal-900 focus:bg-white focus:outline-none dark:border-charcoal-700/60 dark:bg-charcoal-800/40 dark:text-white dark:placeholder-charcoal-500 dark:focus:border-white"
            />
          </div>
        </div>

        {/* Right Nav Options */}
        <div className="flex items-center gap-4">
          {/* Theme Switcher */}
          <button
            onClick={onToggleDarkMode}
            className="p-1.5 rounded-lg text-charcoal-400 hover:text-charcoal-900 hover:bg-charcoal-50 dark:hover:text-white dark:hover:bg-charcoal-800/60 transition-colors"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* Notifications Dropdown */}
          {!isVisitorMode && currentUser && (
            <div className="relative">
              <button
                onClick={() => {
                  setShowNotifications(!showNotifications);
                  setShowProfileMenu(false);
                }}
                className="relative p-1.5 rounded-lg text-charcoal-400 hover:text-charcoal-900 hover:bg-charcoal-50 dark:hover:text-white dark:hover:bg-charcoal-800/60 transition-colors cursor-pointer"
              >
                <Bell className="w-4.5 h-4.5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-2 w-2 rounded-full bg-red-500 ring-2 ring-white dark:ring-charcoal-900 animate-pulse" />
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl border border-charcoal-100 bg-white shadow-2xl py-2 dark:border-charcoal-700/60 dark:bg-charcoal-800 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="flex items-center justify-between border-b border-charcoal-50 dark:border-charcoal-700 px-4 pb-2 mb-2">
                    <span className="text-xs font-semibold text-charcoal-900 dark:text-white">Notifications</span>
                    {unreadCount > 0 && (
                      <button
                        onClick={onMarkAllNotificationsAsRead}
                        className="text-[10px] text-charcoal-400 hover:text-charcoal-900 dark:hover:text-white"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>
                  <div className="max-h-64 overflow-y-auto space-y-1 px-1">
                    {notifications.length === 0 ? (
                      <div className="text-center py-6 text-xs text-charcoal-400 dark:text-charcoal-500">
                        No notifications yet.
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <button
                          key={n.id}
                          onClick={() => handleNotifyClick(n)}
                          className={`w-full text-left p-2 rounded-lg text-xs transition-all flex flex-col gap-0.5 ${
                            n.read
                              ? 'hover:bg-charcoal-50/50 dark:hover:bg-charcoal-700/25 text-charcoal-500 dark:text-charcoal-400'
                              : 'bg-charcoal-50/50 dark:bg-charcoal-700/20 border-l-2 border-charcoal-900 dark:border-white font-medium text-charcoal-900 dark:text-white hover:bg-charcoal-50 dark:hover:bg-charcoal-700/40'
                          }`}
                        >
                          <div className="flex justify-between items-center w-full">
                            <span className="capitalize text-[10px] text-charcoal-400 dark:text-charcoal-500 font-mono tracking-wide">
                              {n.type}
                            </span>
                            <span className="text-[9px] text-charcoal-300 dark:text-charcoal-500 font-mono">
                              {new Date(n.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <span className="font-semibold">{n.title}</span>
                          <span className="text-charcoal-400 dark:text-charcoal-300 leading-normal line-clamp-1">
                            {n.message}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Profile Menu Dropdown */}
          {!isVisitorMode && currentUser ? (
            <div className="relative">
              <button
                onClick={() => {
                  setShowProfileMenu(!showProfileMenu);
                  setShowNotifications(false);
                }}
                className="flex items-center gap-2 focus:outline-none cursor-pointer"
              >
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  className="h-8.5 w-8.5 rounded-full object-cover border border-charcoal-100 dark:border-charcoal-700"
                />
              </button>

              {showProfileMenu && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-charcoal-100 bg-white shadow-2xl py-2 dark:border-charcoal-700/60 dark:bg-charcoal-800 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="border-b border-charcoal-50 dark:border-charcoal-700 px-4 pb-2 mb-2">
                    <p className="text-sm font-semibold text-charcoal-900 dark:text-white leading-tight">
                      {currentUser.name}
                    </p>
                    <p className="text-xs text-charcoal-400 dark:text-charcoal-300 font-mono truncate">
                      {currentUser.email}
                    </p>
                    <span className="inline-flex items-center mt-1 px-1.5 py-0.5 rounded text-[9px] font-mono border bg-charcoal-50 text-charcoal-600 dark:bg-charcoal-700 dark:text-charcoal-300 border-charcoal-100 dark:border-charcoal-600 capitalize">
                      {currentUser.role}
                    </span>
                  </div>

                  <button
                    onClick={() => {
                      onNavigate(getDashboardView());
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-charcoal-600 hover:bg-charcoal-50 hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:bg-charcoal-700/50 dark:hover:text-white text-left"
                  >
                    <LayoutDashboard className="w-4 h-4" />
                    <span>My Dashboard</span>
                  </button>

                  <button
                    onClick={() => {
                      onNavigate('reader-dashboard'); // Readers dashboard hosts settings
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-charcoal-600 hover:bg-charcoal-50 hover:text-charcoal-900 dark:text-charcoal-300 dark:hover:bg-charcoal-700/50 dark:hover:text-white text-left"
                  >
                    <BookOpen className="w-4 h-4" />
                    <span>Reading Profile</span>
                  </button>

                  <div className="border-t border-charcoal-50 dark:border-charcoal-700 my-1" />

                  <button
                    onClick={() => {
                      onNavigate('home');
                      setShowProfileMenu(false);
                    }}
                    className="w-full flex items-center gap-2 px-4 py-2 text-xs text-red-600 hover:bg-red-50 hover:text-red-700 dark:text-red-400 dark:hover:bg-red-950/20 dark:hover:text-red-300 text-left"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Simulate Sign Out</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => onNavigate('reader-dashboard')}
              className="inline-flex items-center justify-center rounded-full bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 transition-all shadow-sm cursor-pointer"
            >
              Sign In
            </button>
          )}

          {/* Mobile Menu Icon */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-1 rounded-lg text-charcoal-500 hover:text-charcoal-900 dark:text-charcoal-400 dark:hover:text-white cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-charcoal-50 dark:border-charcoal-700 bg-white dark:bg-charcoal-900 py-3 px-4 flex flex-col gap-3 animate-in slide-in-from-top-4 duration-150">
          {/* Mobile search */}
          <div className="relative w-full">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-charcoal-300 dark:text-charcoal-500">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              placeholder="Search..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="block w-full rounded-full border border-charcoal-100 bg-charcoal-50 py-1.5 pl-9 pr-4 text-xs text-charcoal-900 focus:outline-none dark:border-charcoal-700 dark:bg-charcoal-800 dark:text-white"
            />
          </div>

          <button
            onClick={() => {
              onNavigate('home');
              setMobileMenuOpen(false);
            }}
            className="text-left text-sm py-1.5 font-medium text-charcoal-900 dark:text-white hover:pl-2 transition-all"
          >
            Articles
          </button>

          {!isVisitorMode && currentUser && (
            <>
              <button
                onClick={() => {
                  onNavigate(getDashboardView());
                  setMobileMenuOpen(false);
                }}
                className="text-left text-sm py-1.5 font-medium text-charcoal-900 dark:text-white hover:pl-2 transition-all"
              >
                My Dashboard
              </button>
              {(currentUser.role === UserRole.AUTHOR || currentUser.role === UserRole.EDITOR || currentUser.role === UserRole.ADMIN) && (
                <button
                  onClick={() => {
                    onNavigate('cms');
                    setMobileMenuOpen(false);
                  }}
                  className="text-left text-sm py-1.5 font-medium text-charcoal-900 dark:text-white hover:pl-2 transition-all"
                >
                  Write New Post
                </button>
              )}
            </>
          )}
        </div>
      )}
    </header>
  );
}
