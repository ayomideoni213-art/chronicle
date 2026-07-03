/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, FormEvent } from 'react';
import { Shield, Users, FileText, Send, Mail, CheckCircle, AlertCircle } from 'lucide-react';
import { User, UserRole, AuditLog } from '../types';

interface AdminDashboardProps {
  currentUser: User;
  onNavigate: (view: string, arg?: string) => void;
  allUsers: User[];
  onUpdateUserRole: (userId: string, role: UserRole) => void;
}

export default function AdminDashboard({
  currentUser,
  onNavigate,
  allUsers,
  onUpdateUserRole,
}: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<'users' | 'logs' | 'newsletter'>('users');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // Newsletter dispatcher state
  const [newsSubject, setNewsSubject] = useState('');
  const [newsBody, setNewsBody] = useState('');
  const [newsStatus, setNewsStatus] = useState<{ type: 'idle' | 'success' | 'error'; message: string }>({
    type: 'idle',
    message: '',
  });

  useEffect(() => {
    fetchAdminLogs();
  }, []);

  const fetchAdminLogs = async () => {
    try {
      const res = await fetch('/api/admin/logs');
      const data = await res.json();
      setAuditLogs(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleDispatchNewsletter = async (e: FormEvent) => {
    e.preventDefault();
    if (!newsSubject || !newsBody) {
      setNewsStatus({ type: 'error', message: 'Subject and Body are required for dispatcher campaigns.' });
      return;
    }

    setNewsStatus({ type: 'idle', message: '' });
    try {
      const res = await fetch('/api/newsletter/dispatch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ subject: newsSubject, body: newsBody }),
      });
      const data = await res.json();
      if (res.ok) {
        setNewsStatus({ type: 'success', message: data.message || 'Newsletter successfully dispatched to list!' });
        setNewsSubject('');
        setNewsBody('');
        fetchAdminLogs(); // Reload audit logs since dispatch is logged
      } else {
        setNewsStatus({ type: 'error', message: data.error || 'Failed to dispatch newsletter campaign.' });
      }
    } catch (err) {
      setNewsStatus({ type: 'error', message: 'Failed to reach dispatch API.' });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 select-none">
      
      {/* Page Title */}
      <div className="border-b border-charcoal-100 dark:border-charcoal-800 pb-5 mb-8">
        <h2 className="text-xl font-display font-bold text-charcoal-900 dark:text-white flex items-center gap-2">
          <Shield className="w-5 h-5 text-red-500 animate-pulse" />
          <span>System Administration Dashboard</span>
        </h2>
        <p className="text-xs text-charcoal-400 dark:text-charcoal-400 mt-0.5">
          Configure security settings, alter user roles, audit structural ledger system events, and dispatch campaigns.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        
        {/* Left Nav menu column */}
        <div className="space-y-1">
          <button
            onClick={() => setActiveTab('users')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'users'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 shadow'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Manage System Roles ({allUsers.length})</span>
          </button>

          <button
            onClick={() => { setActiveTab('logs'); fetchAdminLogs(); }}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'logs'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 shadow'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <FileText className="w-4 h-4" />
            <span>System Audit Log Logs ({auditLogs.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('newsletter')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2.5 transition-all ${
              activeTab === 'newsletter'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 shadow'
                : 'text-charcoal-400 hover:bg-charcoal-50 dark:hover:bg-charcoal-800/40 hover:text-charcoal-900'
            }`}
          >
            <Mail className="w-4 h-4" />
            <span>Campaign Dispatcher</span>
          </button>
        </div>

        {/* Right content display column */}
        <div className="lg:col-span-3 space-y-6">
          
          {/* A. Manage user roles list */}
          {activeTab === 'users' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white uppercase tracking-wider font-mono">
                System User Roles (RBAC Ledger)
              </h3>

              <div className="bg-white rounded-xl border border-charcoal-100 dark:bg-charcoal-900/40 dark:border-charcoal-800 shadow-sm divide-y divide-charcoal-50 dark:divide-charcoal-800/60">
                {allUsers.map((u) => (
                  <div key={u.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <img
                        src={u.avatar}
                        alt={u.name}
                        className="w-10 h-10 rounded-full object-cover border"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-charcoal-900 dark:text-white leading-tight">
                          {u.name}
                        </h4>
                        <p className="text-xs text-charcoal-400 font-mono dark:text-charcoal-400">
                          {u.email}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[10px] text-charcoal-400 font-mono">Role:</span>
                      <select
                        value={u.role}
                        onChange={(e) => onUpdateUserRole(u.id, e.target.value as UserRole)}
                        className="bg-charcoal-50 border border-charcoal-100 text-xs px-2 py-1 rounded focus:outline-none dark:bg-charcoal-800 dark:border-charcoal-700 capitalize font-semibold text-charcoal-900 dark:text-white cursor-pointer"
                      >
                        <option value={UserRole.ADMIN}>Administrator</option>
                        <option value={UserRole.EDITOR}>Editor</option>
                        <option value={UserRole.AUTHOR}>Contributor Author</option>
                        <option value={UserRole.USER}>Registered Reader</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* B. Ledger events logs */}
          {activeTab === 'logs' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white uppercase tracking-wider font-mono">
                Security & Audit logs ledger
              </h3>

              <div className="bg-white rounded-xl border border-charcoal-100 dark:bg-charcoal-900/40 dark:border-charcoal-800 shadow-sm overflow-hidden">
                <div className="bg-charcoal-50 dark:bg-charcoal-800/50 p-2 border-b text-[9px] font-mono uppercase text-charcoal-400 flex justify-between px-4">
                  <span>Audit Event Entry</span>
                  <span>Timestamp (UTC)</span>
                </div>
                <div className="divide-y divide-charcoal-50 dark:divide-charcoal-800/60 max-h-96 overflow-y-auto">
                  {auditLogs.length === 0 ? (
                    <p className="text-center py-10 text-xs text-charcoal-400 italic">Audit log clean.</p>
                  ) : (
                    auditLogs.map((log) => (
                      <div key={log.id} className="p-3.5 px-4 flex justify-between items-center text-xs font-mono">
                        <div className="space-y-1">
                          <span className="inline-block px-1.5 py-0.5 rounded text-[9px] bg-charcoal-50 border uppercase text-charcoal-500 dark:bg-charcoal-800/40 dark:border-charcoal-700">
                            {log.action}
                          </span>
                          <p className="text-charcoal-600 dark:text-charcoal-300 font-sans font-light">
                            {log.details}
                          </p>
                        </div>
                        <span className="text-[10px] text-charcoal-300 dark:text-charcoal-500">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* C. Newsletter dispatch campaigns */}
          {activeTab === 'newsletter' && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white uppercase tracking-wider font-mono">
                Chronicle Announcement dispatch
              </h3>

              <form onSubmit={handleDispatchNewsletter} className="bg-white rounded-xl border border-charcoal-100 p-5 dark:bg-charcoal-900/40 dark:border-charcoal-800 shadow-sm space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-charcoal-400 uppercase mb-1.5">
                    Subject Heading
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Wednesday Dispatch: Unlocking full-stack system capabilities..."
                    value={newsSubject}
                    onChange={(e) => setNewsSubject(e.target.value)}
                    className="w-full bg-charcoal-50 border border-charcoal-100 rounded-lg p-2.5 text-xs text-charcoal-900 focus:outline-none dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white font-sans"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-charcoal-400 uppercase mb-1.5">
                    Email Campaign Body Announcement (Markdown/Text)
                  </label>
                  <textarea
                    rows={6}
                    required
                    placeholder="Write the newsletter broadcast message to active system subscribers..."
                    value={newsBody}
                    onChange={(e) => setNewsBody(e.target.value)}
                    className="w-full bg-charcoal-50 border border-charcoal-100 rounded-lg p-2.5 text-xs text-charcoal-900 focus:outline-none dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white font-mono leading-relaxed"
                  />
                </div>

                <div className="flex justify-between items-center pt-2">
                  <span className="text-[10px] text-charcoal-400">
                    Will be broadcasted directly to all subscribed users.
                  </span>
                  <button
                    type="submit"
                    className="bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 text-xs font-semibold px-4 py-2 rounded-xl cursor-pointer flex items-center gap-1.5 shadow"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Dispatch Campaign</span>
                  </button>
                </div>
              </form>

              {newsStatus.type !== 'idle' && (
                <div className={`p-4 rounded-xl border text-xs flex gap-2.5 items-start leading-relaxed ${
                  newsStatus.type === 'success'
                    ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-950/20 dark:border-green-900'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}>
                  {newsStatus.type === 'success' ? <CheckCircle className="w-4.5 h-4.5 shrink-0" /> : <AlertCircle className="w-4.5 h-4.5 shrink-0" />}
                  <span>{newsStatus.message}</span>
                </div>
              )}
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
