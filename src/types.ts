/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  VISITOR = 'visitor',
  USER = 'user',
  AUTHOR = 'author',
  EDITOR = 'editor',
  ADMIN = 'admin',
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string;
  bio: string;
  role: UserRole;
  followersCount: number;
  followingCount: number;
  createdAt: string;
  isBanned?: boolean;
}

export type PostStatus = 'draft' | 'pending' | 'published' | 'rejected';

export interface Post {
  id: string;
  title: string;
  slug: string;
  content: string;
  summary: string;
  coverImage: string;
  authorId: string;
  category: string;
  tags: string[];
  status: PostStatus;
  createdAt: string;
  publishedAt?: string;
  scheduledAt?: string;
  views: number;
  readTime: number; // in minutes
  likesCount: number;
  commentsCount: number;
  isFeatured: boolean;
  isPinned: boolean;
  editorNotes?: string;
  // Included fields for convenience in UI
  authorName?: string;
  authorAvatar?: string;
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  content: string;
  parentId?: string; // For nested replies
  likesCount: number;
  reportsCount: number;
  isPinned: boolean;
  isSpam: boolean;
  createdAt: string;
  // Included fields for convenience in UI
  authorName?: string;
  authorAvatar?: string;
  authorRole?: UserRole;
  replies?: Comment[];
}

export interface Like {
  id: string;
  userId: string;
  postId: string;
  createdAt: string;
}

export interface Bookmark {
  id: string;
  userId: string;
  postId: string;
  createdAt: string;
}

export interface Follow {
  id: string;
  followerId: string;
  followedId: string;
  createdAt: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'like' | 'comment' | 'follow' | 'publish' | 'system' | 'mention';
  title: string;
  message: string;
  read: boolean;
  link?: string;
  createdAt: string;
}

export interface NewsletterSubscriber {
  email: string;
  status: 'subscribed' | 'unsubscribed';
  createdAt: string;
}

export interface NewsletterCampaign {
  id: string;
  title: string;
  content: string;
  status: 'draft' | 'sent';
  sentAt?: string;
  recipientsCount: number;
}

export interface AuditLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  targetType: string;
  targetId: string;
  details: string;
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reporterName: string;
  targetType: 'comment' | 'post';
  targetId: string;
  reason: string;
  status: 'pending' | 'resolved' | 'dismissed';
  details?: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  postCount: number;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  postCount: number;
}

export interface SiteSettings {
  siteName: string;
  siteDescription: string;
  allowPublicRegistration: boolean;
  requireEmailVerification: boolean;
  newsletterEnabled: boolean;
  commentModerationRequired: boolean;
  footerText: string;
}
