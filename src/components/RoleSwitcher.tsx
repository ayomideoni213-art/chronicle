/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Shield, User, PenTool, BookOpen, Layers, Eye } from 'lucide-react';
import { UserRole, User as UserType } from '../types';

interface RoleSwitcherProps {
  currentUser: UserType | null;
  allUsers: UserType[];
  onSwitchUser: (userId: string, isVisitor: boolean) => void;
  isVisitorMode: boolean;
}

export default function RoleSwitcher({
  currentUser,
  allUsers,
  onSwitchUser,
  isVisitorMode,
}: RoleSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);

  const getRoleBadgeColor = (role: UserRole | 'visitor') => {
    switch (role) {
      case UserRole.ADMIN:
        return 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/40 dark:text-red-400 dark:border-red-900/50';
      case UserRole.EDITOR:
        return 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-900/50';
      case UserRole.AUTHOR:
        return 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/40 dark:text-blue-400 dark:border-blue-900/50';
      case UserRole.USER:
        return 'bg-green-50 text-green-700 border-green-200 dark:bg-green-950/40 dark:text-green-400 dark:border-green-900/50';
      default:
        return 'bg-gray-50 text-gray-600 border-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:border-gray-700';
    }
  };

  const getRoleIcon = (role: UserRole | 'visitor') => {
    switch (role) {
      case UserRole.ADMIN:
        return <Shield className="w-4 h-4" />;
      case UserRole.EDITOR:
        return <Layers className="w-4 h-4" />;
      case UserRole.AUTHOR:
        return <PenTool className="w-4 h-4" />;
      case UserRole.USER:
        return <BookOpen className="w-4 h-4" />;
      default:
        return <Eye className="w-4 h-4" />;
    }
  };

  const getRoleTitle = (role: UserRole | 'visitor') => {
    switch (role) {
      case UserRole.ADMIN: return 'Administrator';
      case UserRole.EDITOR: return 'Editor';
      case UserRole.AUTHOR: return 'Author';
      case UserRole.USER: return 'Registered Reader';
      default: return 'Visitor';
    }
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {isOpen ? (
        <div className="bg-white dark:bg-charcoal-800 border border-charcoal-100 dark:border-charcoal-700/60 rounded-xl shadow-2xl p-4 w-72 max-w-sm mb-2 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center justify-between border-b border-charcoal-50 dark:border-charcoal-700 pb-2 mb-3">
            <h3 className="text-xs font-semibold text-charcoal-400 uppercase tracking-widest">
              RBAC Sandbox Switcher
            </h3>
            <button
              onClick={() => setIsOpen(false)}
              className="text-xs text-charcoal-400 hover:text-charcoal-900 dark:hover:text-white px-1.5 py-0.5 rounded hover:bg-charcoal-50 dark:hover:bg-charcoal-700/50"
            >
              Hide
            </button>
          </div>

          <p className="text-xs text-charcoal-400 dark:text-charcoal-300 mb-3 leading-relaxed">
            Switch accounts below to dynamically view the custom dashboards, CMS editing limits, and content moderation tools of each role:
          </p>

          <div className="space-y-2">
            {/* Seeded Users */}
            {allUsers.map((u) => {
              const isActive = !isVisitorMode && currentUser?.id === u.id;
              return (
                <button
                  key={u.id}
                  onClick={() => {
                    onSwitchUser(u.id, false);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-lg border text-left transition-all ${
                    isActive
                      ? 'border-charcoal-900 bg-charcoal-50 dark:border-white dark:bg-charcoal-700/60'
                      : 'border-transparent hover:border-charcoal-100 dark:hover:border-charcoal-700 hover:bg-charcoal-50 dark:hover:bg-charcoal-700/30'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <img
                      src={u.avatar}
                      alt={u.name}
                      className="w-8 h-8 rounded-full object-cover border border-charcoal-100 dark:border-charcoal-600"
                    />
                    <div>
                      <div className="text-sm font-medium text-charcoal-900 dark:text-white leading-tight">
                        {u.name}
                      </div>
                      <div className="text-xs text-charcoal-400 font-mono dark:text-charcoal-300 truncate max-w-[130px]">
                        {u.email}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border ${getRoleBadgeColor(
                      u.role
                    )}`}
                  >
                    {getRoleIcon(u.role)}
                    <span className="capitalize">{u.role}</span>
                  </div>
                </button>
              );
            })}

            {/* Visitor Option */}
            <button
              onClick={() => {
                onSwitchUser('visitor', true);
                setIsOpen(false);
              }}
              className={`w-full flex items-center justify-between p-2 rounded-lg border text-left transition-all ${
                isVisitorMode
                  ? 'border-charcoal-900 bg-charcoal-50 dark:border-white dark:bg-charcoal-700/60'
                  : 'border-transparent hover:border-charcoal-100 dark:hover:border-charcoal-700 hover:bg-charcoal-50 dark:hover:bg-charcoal-700/30'
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-charcoal-100 dark:bg-charcoal-700 flex items-center justify-center text-charcoal-400">
                  <User className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-sm font-medium text-charcoal-900 dark:text-white leading-tight">
                    Anonymous Visitor
                  </div>
                  <div className="text-xs text-charcoal-400 dark:text-charcoal-300 leading-none mt-0.5">
                    Not logged in
                  </div>
                </div>
              </div>
              <div
                className={`flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono border ${getRoleBadgeColor(
                  'visitor'
                )}`}
              >
                {getRoleIcon('visitor')}
                <span>Visitor</span>
              </div>
            </button>
          </div>
        </div>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="bg-charcoal-900 dark:bg-white text-white dark:text-charcoal-900 border border-charcoal-800 dark:border-charcoal-100 rounded-full px-4 py-2.5 shadow-xl hover:scale-105 transition-all flex items-center gap-2 text-sm font-medium select-none group"
        >
          <Shield className="w-4 h-4 text-amber-400 dark:text-amber-600 group-hover:rotate-12 transition-transform" />
          <span>Switch Sandbox Role</span>
          <span className="bg-charcoal-800 dark:bg-charcoal-100 text-[10px] font-mono text-charcoal-300 dark:text-charcoal-500 px-1.5 py-0.5 rounded-full">
            {isVisitorMode ? 'Visitor' : getRoleTitle(currentUser?.role || UserRole.USER)}
          </span>
        </button>
      )}
    </div>
  );
}
