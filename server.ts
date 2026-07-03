/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { UserRole, User, Post, Comment, Like, Bookmark, Follow, Notification, NewsletterSubscriber, NewsletterCampaign, AuditLog, Report, Category, Tag, SiteSettings, PostStatus } from './src/types.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(express.json());

const PORT = 3000;
const DB_FILE = path.join(__dirname, 'db.json');

// Initialize Gemini Client
let ai: GoogleGenAI | null = null;
if (process.env.GEMINI_API_KEY) {
  ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Global In-Memory Database State
interface DBState {
  users: User[];
  posts: Post[];
  comments: Comment[];
  likes: Like[];
  bookmarks: Bookmark[];
  follows: Follow[];
  notifications: Notification[];
  subscribers: NewsletterSubscriber[];
  campaigns: NewsletterCampaign[];
  auditLogs: AuditLog[];
  reports: Report[];
  categories: Category[];
  tags: Tag[];
  settings: SiteSettings;
}

// Initial Mock Seed Data
const DEFAULT_SETTINGS: SiteSettings = {
  siteName: "Chronicle",
  siteDescription: "A space for deep thoughts, modern engineering, and beautiful design.",
  allowPublicRegistration: true,
  requireEmailVerification: false,
  newsletterEnabled: true,
  commentModerationRequired: false,
  footerText: "© 2026 Chronicle. Crafted with precision."
};

const SEED_USERS: User[] = [
  {
    id: "user-admin",
    email: "admin@chronicle.com",
    name: "Eleanor Vance",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150",
    bio: "Chief Administrator at Chronicle. Passionate about system architecture, editorial integrity, and the future of digital publishing.",
    role: UserRole.ADMIN,
    followersCount: 1420,
    followingCount: 380,
    createdAt: "2026-01-15T10:00:00Z"
  },
  {
    id: "user-editor",
    email: "editor@chronicle.com",
    name: "Marcus Sterling",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150",
    bio: "Senior Editor. Looking for narratives that challenge conventions in tech, product design, and cultural shifts.",
    role: UserRole.EDITOR,
    followersCount: 890,
    followingCount: 410,
    createdAt: "2026-02-10T11:30:00Z"
  },
  {
    id: "user-author",
    email: "author@chronicle.com",
    name: "Sarah Chen",
    avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150",
    bio: "Software Engineer & Tech Author. Writing about React 19, web performance, CSS architecture, and AI-assisted development workflows.",
    role: UserRole.AUTHOR,
    followersCount: 2310,
    followingCount: 190,
    createdAt: "2026-03-01T09:15:00Z"
  },
  {
    id: "user-registered",
    email: "reader@chronicle.com",
    name: "Alex Mercer",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150",
    bio: "Avid reader, product designer, and open-source enthusiast. Always learning.",
    role: UserRole.USER,
    followersCount: 120,
    followingCount: 450,
    createdAt: "2026-04-12T14:20:00Z"
  }
];

const SEED_CATEGORIES: Category[] = [
  { id: "cat-1", name: "Engineering", slug: "engineering", description: "Deep dives into React, TypeScript, database optimization, and cloud architecture.", postCount: 3 },
  { id: "cat-2", name: "Design", slug: "design", description: "Design systems, typography pairings, grid layouts, and visual hierarchy.", postCount: 1 },
  { id: "cat-3", name: "Productivity", slug: "productivity", description: "Methods and workflows for high-performing teams and individual focus.", postCount: 1 },
  { id: "cat-4", name: "Culture & Tech", slug: "culture-tech", description: "How artificial intelligence and digital shifts are shaping human connections.", postCount: 1 }
];

const SEED_TAGS: Tag[] = [
  { id: "tag-react", name: "React 19", slug: "react-19", postCount: 2 },
  { id: "tag-typescript", name: "TypeScript", slug: "typescript", postCount: 2 },
  { id: "tag-design-systems", name: "Design Systems", slug: "design-systems", postCount: 1 },
  { id: "tag-ai", name: "Artificial Intelligence", slug: "ai", postCount: 2 },
  { id: "tag-webdev", name: "Web Development", slug: "webdev", postCount: 3 },
  { id: "tag-productivity", name: "Focus & Flow", slug: "productivity", postCount: 1 }
];

const SEED_POSTS: Post[] = [
  {
    id: "post-1",
    title: "Mastering React 19: Action Hooks, Server Actions, and Async Transitions",
    slug: "mastering-react-19-actions-hooks-transitions",
    summary: "An in-depth analysis of how React 19 redefines asynchronous state, introducing built-in Actions, `useActionState`, `useFormStatus`, and native optimizations.",
    content: `## The Evolution of Async State in React 19

For years, React developers have written boilerplate code to manage loading indicators, error boundaries, and form states. React 19 brings a paradigm shift by elevating **Asynchronous Actions** to first-class library citizens. 

Let's dive deep into the new capabilities and how you can implement them today.

---

### Understanding Async Transitions

React Transitions (introduced in React 18) allowed us to mark updates as non-blocking. In React 19, transitions natively support **asynchronous functions**. When you wrap an async function inside \`startTransition\`, React automatically tracks the pending state for you:

\`\`\`tsx
import { useState, useTransition } from 'react';

function UpdateName() {
  const [name, setName] = useState('');
  const [isPending, startTransition] = useTransition();

  const handleSubmit = () => {
    startTransition(async () => {
      await updateNameOnServer(name);
      // Transition is marked completed automatically!
    });
  };

  return (
    <div>
      <input value={name} onChange={(e) => setName(e.target.value)} />
      <button onClick={handleSubmit} disabled={isPending}>
        {isPending ? 'Updating...' : 'Save Name'}
      </button>
    </div>
  );
}
\`\`\`

### Form Actions and \`useActionState\`

React 19 integrates seamlessly with HTML forms. You can now pass a function directly to the \`action\` attribute of a \`<form>\`. To manage form state elegantly, React 19 introduces the \`useActionState\` hook (previously \`useFormState\` in Canary):

\`\`\`tsx
import { useActionState } from 'react';

async function signupAction(prevState: any, formData: FormData) {
  const email = formData.get('email');
  try {
    await registerUser(email);
    return { success: true, message: 'Welcome aboard!' };
  } catch (error) {
    return { success: false, message: 'Registration failed.' };
  }
}

export function SignupForm() {
  const [state, formAction, isPending] = useActionState(signupAction, null);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <input name="email" type="email" placeholder="Enter your email" required />
      <button type="submit" disabled={isPending}>
        {isPending ? 'Creating Account...' : 'Sign Up'}
      </button>
      {state && (
        <p className={state.success ? 'text-green-600' : 'text-red-500'}>
          {state.message}
        </p>
      )}
    </form>
  );
}
\`\`\`

---

### Why this changes everything

1. **Optimistic Updates**: Using the new \`useOptimistic\` hook, you can instantly render the expected server response before it completes, reverting gracefully if it fails.
2. **Simplified Refetching**: Since React knows when a transition is active, concurrent renders and page boundaries synchronize automatically.
3. **Better UX**: Skeletons and button spinners are managed with pure declarative code.

*What are your thoughts on React 19? Let me know in the comment thread below!*`,
    coverImage: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?w=800",
    authorId: "user-author",
    category: "Engineering",
    tags: ["React 19", "Web Development", "TypeScript"],
    status: "published",
    createdAt: "2026-06-25T08:00:00Z",
    publishedAt: "2026-06-25T10:00:00Z",
    views: 1250,
    readTime: 6,
    likesCount: 42,
    commentsCount: 3,
    isFeatured: true,
    isPinned: false
  },
  {
    id: "post-2",
    title: "Typography and Rhythm: Crafting Editorial Reading Layouts on the Web",
    slug: "typography-and-rhythm-editorial-layouts",
    summary: "How to combine line heights, fluid type scales, tracking, and deep vertical grids to build modern blogging sites that users can read comfortably for hours.",
    content: `## The Art of Vertical Rhythm

Websites are often designed visually as absolute cards or rigid boxes. However, the true essence of an editorial interface lies in its **reading experience**. When a reader settles into a 2,000-word article, minor inconsistencies in line height, column width, and typographic scale create unconscious eye strain.

Here is a guide to designing high-density, legible editorial structures using Tailwind CSS.

---

### 1. The Golden Line Width

The human eye reads most comfortably when lines contain between **45 and 75 characters** (including spaces). If the line is too short, the eye has to move back and forth too frequently, breaking reading flow. If it is too long, it is difficult to find the start of the next line.

In Tailwind, you can enforce this ideal reading width using the \`prose\` container and \`max-w-prose\`:

\`\`\`html
<article class="mx-auto max-w-prose text-gray-800 text-lg leading-relaxed">
  <p>Your beautiful, highly legible text goes here...</p>
</article>
\`\`\`

### 2. Typographic Scale and Contrast

Always pair an elegant, high-impact serif or geometric sans-serif for headings (like **Space Grotesk** or **Playfair Display**) with a stable, neutral neo-grotesque for the body copy (like **Inter** or **System UI**).

| Element | Font Family | Size | Leading | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| H1 (Hero Title) | Space Grotesk | 3rem (4xl) | 1.15 (tight) | -0.02em |
| H2 (Subheaders) | Space Grotesk | 1.875rem (2xl) | 1.25 (snug) | -0.01em |
| Body Text | Inter | 1.125rem (lg) | 1.75 (relaxed) | 0.01em |
| Metadata/Captions | JetBrains Mono | 0.875rem (sm) | 1.5 | 0.05em |

---

### 3. Creating Visual Breakpoints

Incorporate elements that break the visual monotony of long paragraphs:
* **Pull Quotes**: Large, centered text blocks that highlight key points.
* **Marginalia**: Small sidenotes styled in monospaced fonts.
* **Captioned Images**: Generous negative margins around full-bleed media.

Let's look at an example of a premium pull quote styling in Tailwind:

\`\`\`html
<blockquote class="my-8 border-l-4 border-charcoal-900 pl-6 italic text-2xl text-gray-900 font-sans">
  "Design is not just what it looks like and feels like. Design is how it works."
</blockquote>
\`\`\`

By respecting the geometry of typesetting, we transform standard digital pixels into a warm, comfortable reading sanctuary.`,
    coverImage: "https://images.unsplash.com/photo-1513542789411-b6a5d4f31634?w=800",
    authorId: "user-editor",
    category: "Design",
    tags: ["Design Systems", "Web Development"],
    status: "published",
    createdAt: "2026-06-28T14:00:00Z",
    publishedAt: "2026-06-29T09:00:00Z",
    views: 890,
    readTime: 4,
    likesCount: 28,
    commentsCount: 1,
    isFeatured: false,
    isPinned: true
  },
  {
    id: "post-3",
    title: "Unlocking Peak Performance in TypeScript: Compilation and Runtime Best Practices",
    slug: "unlocking-peak-performance-typescript",
    summary: "Discover compiler flags, efficient object mappings, lookup performance, type utilities to optimize compile-times, and fast production JS outputs.",
    content: `## Tuning TypeScript for Production

TypeScript is highly valued for its type-safety and developer experience, but large-scale projects often struggle with creeping build times and unoptimized JavaScript outputs.

This article covers advanced techniques to accelerate your TypeScript compilation times and maximize runtime execution speed.

---

### 1. Optimize Compiler Resolution

The TypeScript compiler (\`tsc\`) spends a massive amount of time crawling file directories. You can dramatically speed up compilation by tweaking your \`tsconfig.json\` to strictly exclude unnecessary modules and outputs:

\`\`\`json
{
  "compilerOptions": {
    "incremental": true,
    "skipLibCheck": true,
    "noEmit": true,
    "moduleResolution": "bundler"
  },
  "exclude": ["node_modules", "dist", "**/*.test.ts"]
}
\`\`\`

* **\`skipLibCheck\`**: Prevents TypeScript from compiling external \`@types/*\` declarations inside your \`node_modules\`. This is a massive time-saver.
* **\`incremental\`**: Tells TypeScript to save files with compiler state metadata, allowing it to compile only modified chunks on subsequent runs.

---

### 2. Lean on Enums Wisely

Standard TypeScript \`enums\` generate helper IIFE lookup objects in the compiled JavaScript. If you are aiming for minimal bundle footprint, use standard TypeScript union literals or objects marked with \`as const\`:

\`\`\`typescript
// Generates runtime overhead
enum UserRole {
  Admin = "ADMIN",
  User = "USER"
}

// Zero-runtime overhead option (Types only!)
const USER_ROLES = {
  ADMIN: "ADMIN",
  USER: "USER"
} as const;

type Role = typeof USER_ROLES[keyof typeof USER_ROLES];
\`\`\`

At Chronicle, we make sure our production builds leverage lightweight types to keep the final payload extremely fast and clean.`,
    coverImage: "https://images.unsplash.com/photo-1516116211223-5c359a36298a?w=800",
    authorId: "user-author",
    category: "Engineering",
    tags: ["TypeScript", "Web Development"],
    status: "published",
    createdAt: "2026-07-01T10:30:00Z",
    publishedAt: "2026-07-01T11:00:00Z",
    views: 410,
    readTime: 5,
    likesCount: 19,
    commentsCount: 1,
    isFeatured: false,
    isPinned: false
  },
  {
    id: "post-4",
    title: "Designing the Perfect Creative Flow: Eliminating Friction in AI-Assisted Work",
    slug: "designing-perfect-creative-flow-ai",
    summary: "A blueprint for structuring a focused mindspace when coding and writing alongside large language models, maintaining personal agency and creative spark.",
    content: `## The Modern Creative Paradox

As software engineers and writers, we now have access to incredibly powerful partners in the form of LLMs. We can generate layouts, write outlines, or analyze complex bugs in seconds. 

However, with this volume of automation comes a new danger: **The erosion of personal focus**. If we simply let the model write everything, we lose the mental gymnastics that foster deep learning and genuine inspiration.

Here is a guide to designing a high-efficiency flow that balances machine leverage with human agency.

---

### The Sandbox Framework

When starting a new feature or essay, **never** begin with a blank prompt box. Instead, establish your Sandbox:

1. **The Human Seed**: Outline the thesis, primary data structures, or visual skeleton entirely in your own words.
2. **The Surgical Delegate**: Delegate specific, high-friction tasks to the AI (e.g., "Write a regex parser for this spec" or "Generate 5 header variations emphasizing minimalism").
3. **The Critique Loop**: Review every line generated. If you cannot explain what a line does, delete it or ask for a detailed breakdown.

By keeping the creative reins in your hands, AI becomes a powerful multiplier rather than a replacement for your craft.`,
    coverImage: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800",
    authorId: "user-admin",
    category: "Productivity",
    tags: ["Focus & Flow", "Artificial Intelligence"],
    status: "published",
    createdAt: "2026-07-02T05:00:00Z",
    publishedAt: "2026-07-02T06:00:00Z",
    views: 120,
    readTime: 3,
    likesCount: 12,
    commentsCount: 0,
    isFeatured: false,
    isPinned: false
  },
  {
    id: "post-5",
    title: "Draft Article: Next-Gen CSS Layout Techniques",
    slug: "draft-next-gen-css-layout-techniques",
    summary: "Exploring CSS anchor positioning, scroll-driven animations, and container queries.",
    content: "This is a draft exploring upcoming CSS features. Anchor positioning allows elements to anchor dynamically to targets without JS overhead...",
    coverImage: "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=800",
    authorId: "user-author",
    category: "Engineering",
    tags: ["Web Development"],
    status: "draft",
    createdAt: "2026-07-02T07:00:00Z",
    views: 0,
    readTime: 4,
    likesCount: 0,
    commentsCount: 0,
    isFeatured: false,
    isPinned: false
  },
  {
    id: "post-6",
    title: "Pending Post: The Rise of Ethical AI Systems",
    slug: "pending-rise-of-ethical-ai-systems",
    summary: "How engineers are tackling bias, safety constraints, and intellectual property in modern neural architectures.",
    content: "As deep models scale, establishing ethical guardrails is no longer an afterthought. This article details current auditing approaches, safety-tuning benchmarks, and open datasets designed to evaluate model fairness and transparency across various domains.",
    coverImage: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?w=800",
    authorId: "user-author",
    category: "Culture & Tech",
    tags: ["Artificial Intelligence"],
    status: "pending",
    createdAt: "2026-07-02T07:30:00Z",
    views: 0,
    readTime: 5,
    likesCount: 0,
    commentsCount: 0,
    isFeatured: false,
    isPinned: false
  }
];

const SEED_COMMENTS: Comment[] = [
  {
    id: "comm-1",
    postId: "post-1",
    authorId: "user-registered",
    content: "This is a stellar breakdown of React 19 Actions! I've been experimenting with `useActionState` in my project and it simplifies our form state dramatically. No more keeping track of `isLoading` manually!",
    likesCount: 8,
    reportsCount: 0,
    isPinned: false,
    isSpam: false,
    createdAt: "2026-06-25T12:30:00Z"
  },
  {
    id: "comm-2",
    postId: "post-1",
    parentId: "comm-1", // Nested reply!
    authorId: "user-author",
    content: "Exactly, Alex! It's amazing how much boilerplate code just disappears once you adopt Async Transitions. Thanks for reading!",
    likesCount: 4,
    reportsCount: 0,
    isPinned: false,
    isSpam: false,
    createdAt: "2026-06-25T13:00:00Z"
  },
  {
    id: "comm-3",
    postId: "post-1",
    authorId: "user-editor",
    content: "Very comprehensive article, Sarah. The diagramming and actual code snippets of `useActionState` make this highly informative for our readers. Kept it simple and readable.",
    likesCount: 12,
    reportsCount: 0,
    isPinned: true,
    isSpam: false,
    createdAt: "2026-06-25T14:45:00Z"
  },
  {
    id: "comm-4",
    postId: "post-2",
    authorId: "user-author",
    content: "This article is an absolute visual treat. I've been adjusting my own personal blog's max-width to `max-w-prose` based on your advice and it looks instantly more premium and readable. Love the tip on line spacing!",
    likesCount: 5,
    reportsCount: 0,
    isPinned: false,
    isSpam: false,
    createdAt: "2026-06-29T10:15:00Z"
  },
  {
    id: "comm-5",
    postId: "post-3",
    authorId: "user-registered",
    content: "The tip on TypeScript enums is golden! I had no idea standard enums generated lookup IIFE functions that add dead code to our bundles. Swapping to `as const` right away.",
    likesCount: 6,
    reportsCount: 0,
    isPinned: false,
    isSpam: false,
    createdAt: "2026-07-01T15:20:00Z"
  }
];

const SEED_AUDIT_LOGS: AuditLog[] = [
  {
    id: "log-1",
    userId: "user-admin",
    userName: "Eleanor Vance",
    userRole: UserRole.ADMIN,
    action: "SITE_SETTINGS_UPDATE",
    targetType: "SiteSettings",
    targetId: "global",
    details: "Updated footer text and toggled comment moderation settings.",
    createdAt: "2026-07-02T01:00:00Z"
  },
  {
    id: "log-2",
    userId: "user-editor",
    userName: "Marcus Sterling",
    userRole: UserRole.EDITOR,
    action: "POST_PIN",
    targetType: "Post",
    targetId: "post-2",
    details: "Pinned 'Typography and Rhythm' article to home board.",
    createdAt: "2026-06-29T09:30:00Z"
  },
  {
    id: "log-3",
    userId: "user-admin",
    userName: "Eleanor Vance",
    userRole: UserRole.ADMIN,
    action: "ROLE_PROMOTION",
    targetType: "User",
    targetId: "user-author",
    details: "Promoted Sarah Chen's role to Author.",
    createdAt: "2026-03-01T09:00:00Z"
  }
];

const SEED_NOTIFICATIONS: Notification[] = [
  {
    id: "notif-1",
    userId: "user-author",
    type: "comment",
    title: "New Comment Thread",
    message: "Alex Mercer commented on your post 'Mastering React 19'",
    read: false,
    link: "post-1",
    createdAt: "2026-06-25T12:30:00Z"
  },
  {
    id: "notif-2",
    userId: "user-author",
    type: "like",
    title: "Post Liked",
    message: "Eleanor Vance liked your post 'Mastering React 19'",
    read: true,
    link: "post-1",
    createdAt: "2026-06-25T11:00:00Z"
  },
  {
    id: "notif-3",
    userId: "user-editor",
    type: "publish",
    title: "Review Submitted",
    message: "Sarah Chen submitted 'Pending Post: Rise of Ethical AI' for editor review.",
    read: false,
    link: "post-6",
    createdAt: "2026-07-02T07:30:00Z"
  }
];

const SEED_SUBSCRIBERS: NewsletterSubscriber[] = [
  { email: "reader-one@gmail.com", status: "subscribed", createdAt: "2026-05-10T11:00:00Z" },
  { email: "dev-enthusiast@outlook.com", status: "subscribed", createdAt: "2026-06-01T14:30:00Z" },
  { email: "ux-designer@designhub.io", status: "subscribed", createdAt: "2026-06-15T09:12:00Z" }
];

const SEED_CAMPAIGNS: NewsletterCampaign[] = [
  {
    id: "camp-1",
    title: "Welcome to Chronicle: Typos, Tech & Systems",
    content: "Hello from Eleanor Vance! Welcome to our first official newsletter. We've compiled our best posts on React 19, Typography rhythm, and TS compile performance...",
    status: "sent",
    sentAt: "2026-06-30T10:00:00Z",
    recipientsCount: 3
  }
];

// Helper to load/save database
function loadDB(): DBState {
  try {
    if (fs.existsSync(DB_FILE)) {
      const data = fs.readFileSync(DB_FILE, 'utf-8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading database file, returning default seed:", error);
  }

  // Fallback to seed data and write to disk
  const state: DBState = {
    users: SEED_USERS,
    posts: SEED_POSTS,
    comments: SEED_COMMENTS,
    likes: [],
    bookmarks: [],
    follows: [],
    notifications: SEED_NOTIFICATIONS,
    subscribers: SEED_SUBSCRIBERS,
    campaigns: SEED_CAMPAIGNS,
    auditLogs: SEED_AUDIT_LOGS,
    reports: [],
    categories: SEED_CATEGORIES,
    tags: SEED_TAGS,
    settings: DEFAULT_SETTINGS
  };
  saveDB(state);
  return state;
}

function saveDB(state: DBState) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (error) {
    console.error("Error writing database file:", error);
  }
}

// REST API Route Controllers

// Auth APIs (Supports easy profile switching for evaluation)
app.get('/api/auth/users', (req, res) => {
  const db = loadDB();
  res.json(db.users);
});

app.get('/api/users', (req, res) => {
  const db = loadDB();
  res.json(db.users);
});

app.get('/api/auth/me', (req, res) => {
  const db = loadDB();
  const userId = req.headers['authorization'] || 'user-admin'; // Fallback to Admin for quick startup
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json(user);
});

app.post('/api/auth/switch-role', (req, res) => {
  const { userId } = req.body;
  const db = loadDB();
  const user = db.users.find(u => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({ message: "Switched successfully", user });
});

// Post APIs
app.get('/api/posts', (req, res) => {
  const db = loadDB();
  const { status, category, tag, authorId, search, featured, pinned } = req.query;

  let filteredPosts = [...db.posts];

  // If role is visitor/user, they can only see PUBLISHED posts!
  // Unless we filter specifically by authorId for drafts in dashboard
  const viewerRole = req.headers['x-viewer-role'] as string;
  const viewerId = req.headers['authorization'] as string;

  if (viewerRole === UserRole.VISITOR || viewerRole === UserRole.USER) {
    filteredPosts = filteredPosts.filter(p => p.status === 'published');
  } else if (viewerRole === UserRole.AUTHOR) {
    // Authors can see published posts + their own drafts/pending
    filteredPosts = filteredPosts.filter(p => p.status === 'published' || p.authorId === viewerId);
  }
  // Editors & Admins can see all statuses

  if (status) {
    filteredPosts = filteredPosts.filter(p => p.status === status);
  }
  if (category) {
    filteredPosts = filteredPosts.filter(p => p.category.toLowerCase() === (category as string).toLowerCase());
  }
  if (tag) {
    filteredPosts = filteredPosts.filter(p => p.tags.some(t => t.toLowerCase() === (tag as string).toLowerCase()));
  }
  if (authorId) {
    filteredPosts = filteredPosts.filter(p => p.authorId === authorId);
  }
  if (featured === 'true') {
    filteredPosts = filteredPosts.filter(p => p.isFeatured);
  }
  if (pinned === 'true') {
    filteredPosts = filteredPosts.filter(p => p.isPinned);
  }
  if (search) {
    const q = (search as string).toLowerCase();
    filteredPosts = filteredPosts.filter(p => 
      p.title.toLowerCase().includes(q) || 
      p.summary.toLowerCase().includes(q) || 
      p.content.toLowerCase().includes(q)
    );
  }

  // Attach Author metadata for display
  const richPosts = filteredPosts.map(p => {
    const author = db.users.find(u => u.id === p.authorId);
    return {
      ...p,
      authorName: author ? author.name : "Anonymous",
      authorAvatar: author ? author.avatar : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"
    };
  });

  // Sort: pinned first, then date descending
  richPosts.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  res.json(richPosts);
});

app.get('/api/posts/:idOrSlug', (req, res) => {
  const db = loadDB();
  const { idOrSlug } = req.params;

  const post = db.posts.find(p => p.id === idOrSlug || p.slug === idOrSlug);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  // Increment views
  post.views += 1;
  saveDB(db);

  const author = db.users.find(u => u.id === post.authorId);
  res.json({
    ...post,
    authorName: author ? author.name : "Anonymous",
    authorAvatar: author ? author.avatar : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150"
  });
});

app.post('/api/posts', (req, res) => {
  const db = loadDB();
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || (user.role !== UserRole.AUTHOR && user.role !== UserRole.ADMIN && user.role !== UserRole.EDITOR)) {
    return res.status(403).json({ error: "Unprivileged. Author role required." });
  }

  const { title, content, summary, category, tags, coverImage, status, scheduledAt } = req.body;

  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '');

  const readingTime = Math.max(1, Math.ceil(content.split(/\s+/).length / 200));

  const newPost: Post = {
    id: `post-${Date.now()}`,
    title,
    slug,
    content,
    summary: summary || content.substring(0, 160) + "...",
    coverImage: coverImage || "https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800",
    authorId: userId,
    category: category || "Engineering",
    tags: tags || [],
    status: status || "draft",
    createdAt: new Date().toISOString(),
    publishedAt: status === "published" ? new Date().toISOString() : undefined,
    scheduledAt: scheduledAt || undefined,
    views: 0,
    readTime: readingTime,
    likesCount: 0,
    commentsCount: 0,
    isFeatured: false,
    isPinned: false
  };

  db.posts.push(newPost);

  // Add audit log
  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: "POST_CREATE",
    targetType: "Post",
    targetId: newPost.id,
    details: `Created post titled "${title}" with status "${newPost.status}".`,
    createdAt: new Date().toISOString()
  });

  // If status is pending, notify editors
  if (newPost.status === 'pending') {
    db.users.filter(u => u.role === UserRole.EDITOR || u.role === UserRole.ADMIN).forEach(u => {
      db.notifications.unshift({
        id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
        userId: u.id,
        type: 'publish',
        title: "Review Requested",
        message: `${user.name} submitted "${title}" for editor review.`,
        read: false,
        link: newPost.id,
        createdAt: new Date().toISOString()
      });
    });
  }

  saveDB(db);
  res.status(210).json(newPost);
});

app.put('/api/posts/:id', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const postIndex = db.posts.findIndex(p => p.id === id);
  if (postIndex === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const post = db.posts[postIndex];

  // Permissions: Author can edit own, Editors/Admins can edit any
  const canEdit = post.authorId === userId || user.role === UserRole.EDITOR || user.role === UserRole.ADMIN;
  if (!canEdit) {
    return res.status(403).json({ error: "Permission denied to edit this post." });
  }

  const { title, content, summary, category, tags, coverImage, status, isFeatured, isPinned, scheduledAt, editorNotes } = req.body;

  const readingTime = content ? Math.max(1, Math.ceil(content.split(/\s+/).length / 200)) : post.readTime;

  // Track status transitions
  const statusTransition = status && status !== post.status;

  db.posts[postIndex] = {
    ...post,
    title: title || post.title,
    slug: title ? title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '') : post.slug,
    content: content || post.content,
    summary: summary || post.summary,
    category: category || post.category,
    tags: tags || post.tags,
    coverImage: coverImage || post.coverImage,
    status: status || post.status,
    isFeatured: isFeatured !== undefined ? isFeatured : post.isFeatured,
    isPinned: isPinned !== undefined ? isPinned : post.isPinned,
    scheduledAt: scheduledAt || post.scheduledAt,
    editorNotes: editorNotes !== undefined ? editorNotes : post.editorNotes,
    readTime: readingTime,
    publishedAt: (status === 'published' && post.status !== 'published') ? new Date().toISOString() : post.publishedAt
  };

  const updatedPost = db.posts[postIndex];

  // Log audit trail
  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: "POST_UPDATE",
    targetType: "Post",
    targetId: id,
    details: `Updated post "${updatedPost.title}"${statusTransition ? ` (status: ${post.status} -> ${updatedPost.status})` : ''}.`,
    createdAt: new Date().toISOString()
  });

  // Notifications for editor decisions
  if (statusTransition && updatedPost.authorId !== user.id) {
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: updatedPost.authorId,
      type: updatedPost.status === 'published' ? 'publish' : 'system',
      title: updatedPost.status === 'published' ? "Article Published!" : "Review Status Updated",
      message: `Your article "${updatedPost.title}" has been ${updatedPost.status} by ${user.name}. ${editorNotes ? `Notes: "${editorNotes}"` : ''}`,
      read: false,
      link: updatedPost.id,
      createdAt: new Date().toISOString()
    });
  }

  saveDB(db);
  res.json(updatedPost);
});

app.delete('/api/posts/:id', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  const postIndex = db.posts.findIndex(p => p.id === id);
  if (postIndex === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const post = db.posts[postIndex];
  const canDelete = post.authorId === userId || user.role === UserRole.ADMIN;
  if (!canDelete) {
    return res.status(403).json({ error: "Permission denied." });
  }

  db.posts.splice(postIndex, 1);

  // Clean up post comments, likes, and bookmarks
  db.comments = db.comments.filter(c => c.postId !== id);
  db.likes = db.likes.filter(l => l.postId !== id);
  db.bookmarks = db.bookmarks.filter(b => b.postId !== id);

  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: "POST_DELETE",
    targetType: "Post",
    targetId: id,
    details: `Deleted post titled "${post.title}".`,
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.json({ message: "Post deleted successfully" });
});

// Post Interactions (Likes & Bookmarks)
app.post('/api/posts/:id/like', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const userId = req.headers['authorization'] as string;

  if (!userId || userId === 'visitor') {
    return res.status(401).json({ error: "Sign-in required to like posts." });
  }

  const post = db.posts.find(p => p.id === id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const existingLikeIndex = db.likes.findIndex(l => l.userId === userId && l.postId === id);
  let liked = false;

  if (existingLikeIndex > -1) {
    db.likes.splice(existingLikeIndex, 1);
    post.likesCount = Math.max(0, post.likesCount - 1);
  } else {
    db.likes.push({
      id: `like-${Date.now()}`,
      userId,
      postId: id,
      createdAt: new Date().toISOString()
    });
    post.likesCount += 1;
    liked = true;

    // Send notification to author
    if (post.authorId !== userId) {
      const liker = db.users.find(u => u.id === userId);
      db.notifications.unshift({
        id: `notif-${Date.now()}`,
        userId: post.authorId,
        type: 'like',
        title: "New Like",
        message: `${liker?.name || "Someone"} liked your post "${post.title}"`,
        read: false,
        link: post.id,
        createdAt: new Date().toISOString()
      });
    }
  }

  saveDB(db);
  res.json({ liked, likesCount: post.likesCount });
});

app.post('/api/posts/:id/bookmark', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const userId = req.headers['authorization'] as string;

  if (!userId || userId === 'visitor') {
    return res.status(401).json({ error: "Sign-in required to bookmark posts." });
  }

  const post = db.posts.find(p => p.id === id);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const existingIndex = db.bookmarks.findIndex(b => b.userId === userId && b.postId === id);
  let bookmarked = false;

  if (existingIndex > -1) {
    db.bookmarks.splice(existingIndex, 1);
  } else {
    db.bookmarks.push({
      id: `book-${Date.now()}`,
      userId,
      postId: id,
      createdAt: new Date().toISOString()
    });
    bookmarked = true;
  }

  saveDB(db);
  res.json({ bookmarked });
});

// Check if current user liked/bookmarked a post
app.get('/api/posts/:id/interaction', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const userId = req.headers['authorization'] as string;

  if (!userId || userId === 'visitor') {
    return res.json({ liked: false, bookmarked: false });
  }

  const liked = db.likes.some(l => l.userId === userId && l.postId === id);
  const bookmarked = db.bookmarks.some(b => b.userId === userId && b.postId === id);

  res.json({ liked, bookmarked });
});

// Nested Comments System
app.get('/api/posts/:postId/comments', (req, res) => {
  const db = loadDB();
  const { postId } = req.params;

  // Filter comments for this post
  const comments = db.comments.filter(c => c.postId === postId && !c.isSpam);

  // Map author info
  const commentsWithAuthors = comments.map(c => {
    const author = db.users.find(u => u.id === c.authorId);
    return {
      ...c,
      authorName: author ? author.name : "Anonymous",
      authorAvatar: author ? author.avatar : "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150",
      authorRole: author ? author.role : UserRole.VISITOR
    };
  });

  // Construct nested tree structure (handles deep replies)
  const commentMap = new Map<string, Comment & { replies: Comment[] }>();
  const rootComments: Array<Comment & { replies: Comment[] }> = [];

  // Populate map
  commentsWithAuthors.forEach(c => {
    commentMap.set(c.id, { ...c, replies: [] });
  });

  // Build structure
  commentMap.forEach(c => {
    if (c.parentId && commentMap.has(c.parentId)) {
      commentMap.get(c.parentId)!.replies.push(c);
    } else {
      rootComments.push(c);
    }
  });

  // Pin comments sort
  rootComments.sort((a, b) => {
    if (a.isPinned && !b.isPinned) return -1;
    if (!a.isPinned && b.isPinned) return 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });

  res.json(rootComments);
});

app.post('/api/posts/:postId/comments', (req, res) => {
  const db = loadDB();
  const { postId } = req.params;
  const { content, parentId } = req.body;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || userId === 'visitor') {
    return res.status(401).json({ error: "Log in required to leave comments." });
  }

  const post = db.posts.find(p => p.id === postId);
  if (!post) return res.status(404).json({ error: "Post not found" });

  const newComment: Comment = {
    id: `comm-${Date.now()}`,
    postId,
    authorId: userId,
    content,
    parentId,
    likesCount: 0,
    reportsCount: 0,
    isPinned: false,
    isSpam: false,
    createdAt: new Date().toISOString()
  };

  db.comments.push(newComment);
  post.commentsCount += 1;

  // Add notification for author
  if (post.authorId !== userId) {
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: post.authorId,
      type: 'comment',
      title: "New Comment",
      message: `${user.name} commented on your article "${post.title}"`,
      read: false,
      link: post.id,
      createdAt: new Date().toISOString()
    });
  }

  // If a nested reply, also notify the parent commenter
  if (parentId) {
    const parentComment = db.comments.find(c => c.id === parentId);
    if (parentComment && parentComment.authorId !== userId) {
      db.notifications.unshift({
        id: `notif-${Date.now()}-reply`,
        userId: parentComment.authorId,
        type: 'comment',
        title: "New Reply Received",
        message: `${user.name} replied to your comment: "${content.substring(0, 40)}..."`,
        read: false,
        link: post.id,
        createdAt: new Date().toISOString()
      });
    }
  }

  saveDB(db);
  res.status(210).json({
    ...newComment,
    authorName: user.name,
    authorAvatar: user.avatar,
    authorRole: user.role
  });
});

app.post('/api/comments/:id/like', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const comment = db.comments.find(c => c.id === id);
  if (!comment) return res.status(404).json({ error: "Comment not found" });

  comment.likesCount += 1;
  saveDB(db);
  res.json({ likesCount: comment.likesCount });
});

app.post('/api/comments/:id/report', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const { reason } = req.body;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  const comment = db.comments.find(c => c.id === id);
  if (!comment) return res.status(404).json({ error: "Comment not found" });

  comment.reportsCount += 1;

  db.reports.unshift({
    id: `rep-${Date.now()}`,
    reporterId: userId || 'visitor',
    reporterName: user ? user.name : "Visitor",
    targetType: 'comment',
    targetId: id,
    reason: reason || "Unsuited content / Spam",
    status: 'pending',
    details: comment.content,
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.json({ message: "Comment reported. Content Moderation is reviewing." });
});

// Notifications
app.get('/api/notifications', (req, res) => {
  const db = loadDB();
  const userId = req.headers['authorization'] as string;

  if (!userId || userId === 'visitor') {
    return res.json([]);
  }

  const notifications = db.notifications.filter(n => n.userId === userId);
  res.json(notifications);
});

app.post('/api/notifications/:id/read', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const notif = db.notifications.find(n => n.id === id);
  if (notif) {
    notif.read = true;
    saveDB(db);
  }
  res.json({ success: true });
});

app.post('/api/notifications/read-all', (req, res) => {
  const db = loadDB();
  const userId = req.headers['authorization'] as string;
  db.notifications.filter(n => n.userId === userId).forEach(n => n.read = true);
  saveDB(db);
  res.json({ success: true });
});

// Follower system
app.post('/api/users/:id/follow', (req, res) => {
  const db = loadDB();
  const targetId = req.params.id;
  const followerId = req.headers['authorization'] as string;

  if (!followerId || followerId === 'visitor') {
    return res.status(401).json({ error: "Sign-in required to follow authors." });
  }

  const followedUser = db.users.find(u => u.id === targetId);
  const followerUser = db.users.find(u => u.id === followerId);

  if (!followedUser || !followerUser) {
    return res.status(404).json({ error: "User not found" });
  }

  const existingFollowIndex = db.follows.findIndex(f => f.followerId === followerId && f.followedId === targetId);
  let followed = false;

  if (existingFollowIndex > -1) {
    db.follows.splice(existingFollowIndex, 1);
    followedUser.followersCount = Math.max(0, followedUser.followersCount - 1);
    followerUser.followingCount = Math.max(0, followerUser.followingCount - 1);
  } else {
    db.follows.push({
      id: `fol-${Date.now()}`,
      followerId,
      followedId: targetId,
      createdAt: new Date().toISOString()
    });
    followedUser.followersCount += 1;
    followerUser.followingCount += 1;
    followed = true;

    // Send notification
    db.notifications.unshift({
      id: `notif-${Date.now()}`,
      userId: targetId,
      type: 'follow',
      title: "New Follower",
      message: `${followerUser.name} started following you.`,
      read: false,
      createdAt: new Date().toISOString()
    });
  }

  saveDB(db);
  res.json({ followed, followersCount: followedUser.followersCount });
});

app.get('/api/users/:id/following-status', (req, res) => {
  const db = loadDB();
  const targetId = req.params.id;
  const followerId = req.headers['authorization'] as string;

  if (!followerId || followerId === 'visitor') {
    return res.json({ followed: false });
  }

  const followed = db.follows.some(f => f.followerId === followerId && f.followedId === targetId);
  res.json({ followed });
});

// Newsletter Subscriber APIs
app.post('/api/newsletter/subscribe', (req, res) => {
  const db = loadDB();
  const { email } = req.body;

  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: "Invalid email address." });
  }

  const exists = db.subscribers.some(s => s.email.toLowerCase() === email.toLowerCase());
  if (exists) {
    return res.json({ message: "You are already subscribed to Chronicle!" });
  }

  db.subscribers.push({
    email: email.toLowerCase(),
    status: 'subscribed',
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.status(210).json({ message: "Successfully subscribed to the newsletter!" });
});

// Admin Settings APIs
app.get('/api/admin/settings', (req, res) => {
  const db = loadDB();
  res.json(db.settings);
});

app.put('/api/admin/settings', (req, res) => {
  const db = loadDB();
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Requires administrator privileges." });
  }

  db.settings = {
    ...db.settings,
    ...req.body
  };

  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: "SITE_SETTINGS_UPDATE",
    targetType: "SiteSettings",
    targetId: "global",
    details: "Updated global platform configuration settings.",
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.json(db.settings);
});

// Admin Moderation / Audit Logs
app.get('/api/admin/audit-logs', (req, res) => {
  const db = loadDB();
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Admin only" });
  }

  res.json(db.auditLogs);
});

app.get('/api/admin/reports', (req, res) => {
  const db = loadDB();
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || (user.role !== UserRole.ADMIN && user.role !== UserRole.EDITOR)) {
    return res.status(403).json({ error: "Access denied" });
  }

  res.json(db.reports);
});

app.post('/api/admin/reports/:id/resolve', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const { action } = req.body; // 'dismiss' or 'delete'
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || (user.role !== UserRole.ADMIN && user.role !== UserRole.EDITOR)) {
    return res.status(403).json({ error: "Access denied" });
  }

  const reportIndex = db.reports.findIndex(r => r.id === id);
  if (reportIndex === -1) return res.status(404).json({ error: "Report not found" });

  const report = db.reports[reportIndex];

  if (action === 'delete') {
    if (report.targetType === 'comment') {
      const commentIndex = db.comments.findIndex(c => c.id === report.targetId);
      if (commentIndex > -1) {
        const comment = db.comments[commentIndex];
        // Soft delete or filter
        db.comments.splice(commentIndex, 1);
        // decrement post comment count
        const post = db.posts.find(p => p.id === comment.postId);
        if (post) post.commentsCount = Math.max(0, post.commentsCount - 1);
      }
    }
    report.status = 'resolved';
  } else {
    report.status = 'dismissed';
  }

  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: `REPORT_${action.toUpperCase()}`,
    targetType: "Report",
    targetId: id,
    details: `Resolved report on comment/post ID "${report.targetId}" via "${action}".`,
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.json({ message: "Report successfully processed.", report });
});

// Admin User Management
app.get('/api/admin/users', (req, res) => {
  const db = loadDB();
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Admin only" });
  }

  res.json(db.users);
});

app.put('/api/admin/users/:id/role', (req, res) => {
  const db = loadDB();
  const targetId = req.params.id;
  const { role } = req.body;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Admin only" });
  }

  const targetUser = db.users.find(u => u.id === targetId);
  if (!targetUser) return res.status(404).json({ error: "User not found" });

  const oldRole = targetUser.role;
  targetUser.role = role as UserRole;

  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: "ROLE_CHANGE",
    targetType: "User",
    targetId: targetId,
    details: `Changed role of user "${targetUser.name}" from "${oldRole}" to "${role}".`,
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.json(targetUser);
});

app.put('/api/admin/users/:id/ban', (req, res) => {
  const db = loadDB();
  const targetId = req.params.id;
  const { ban } = req.body;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Admin only" });
  }

  const targetUser = db.users.find(u => u.id === targetId);
  if (!targetUser) return res.status(404).json({ error: "User not found" });

  targetUser.isBanned = ban;

  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: ban ? "USER_BAN" : "USER_UNBAN",
    targetType: "User",
    targetId: targetId,
    details: `${ban ? 'Banned' : 'Unbanned'} user "${targetUser.name}".`,
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.json(targetUser);
});

// Admin Post and Comment Moderation
app.post('/api/admin/reports/comment-delete-mock', (req, res) => {
  const db = loadDB();
  const { commentId } = req.body;
  const commentIndex = db.comments.findIndex(c => c.id === commentId);
  if (commentIndex > -1) {
    const comment = db.comments[commentIndex];
    db.comments.splice(commentIndex, 1);
    
    // Decrement post comments count
    const post = db.posts.find(p => p.id === comment.postId);
    if (post) {
      post.commentsCount = Math.max(0, post.commentsCount - 1);
    }
    
    // Log the deletion mock
    const userId = req.headers['authorization'] as string;
    const user = db.users.find(u => u.id === userId);
    db.auditLogs.unshift({
      id: `log-${Date.now()}`,
      userId: user ? user.id : 'unknown',
      userName: user ? user.name : 'System',
      userRole: user ? user.role : UserRole.VISITOR,
      action: "COMMENT_DELETE_MOCK",
      targetType: "Comment",
      targetId: commentId,
      details: `Deleted comment ID "${commentId}" (content: "${comment.content.substring(0, 60)}...") via mock delete.`,
      createdAt: new Date().toISOString()
    });
    
    saveDB(db);
    return res.json({ success: true, message: "Comment deleted successfully." });
  }
  res.status(404).json({ error: "Comment not found" });
});

app.post('/api/admin/posts/:id/approve', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || (user.role !== UserRole.ADMIN && user.role !== UserRole.EDITOR)) {
    return res.status(403).json({ error: "Unauthorized. Admin or Editor role required." });
  }

  const postIndex = db.posts.findIndex(p => p.id === id);
  if (postIndex === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const post = db.posts[postIndex];
  const oldStatus = post.status;
  post.status = 'published';
  post.publishedAt = new Date().toISOString();

  // Log in audit logs
  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: "POST_APPROVE",
    targetType: "Post",
    targetId: id,
    details: `Approved post titled "${post.title}" (status changed from "${oldStatus}" to "published").`,
    createdAt: new Date().toISOString()
  });

  // Notify author
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: post.authorId,
    type: 'publish',
    title: "Article Approved",
    message: `Your article "${post.title}" has been approved and published by ${user.name}.`,
    read: false,
    link: post.id,
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.json({ success: true, post });
});

app.post('/api/admin/posts/:id/reject', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const { feedback } = req.body;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || (user.role !== UserRole.ADMIN && user.role !== UserRole.EDITOR)) {
    return res.status(403).json({ error: "Unauthorized. Admin or Editor role required." });
  }

  const postIndex = db.posts.findIndex(p => p.id === id);
  if (postIndex === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const post = db.posts[postIndex];
  post.status = 'draft'; // return to draft so author can edit
  post.editorNotes = feedback || "Needs improvements";

  // Log in audit logs
  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: "POST_REJECT",
    targetType: "Post",
    targetId: id,
    details: `Rejected post titled "${post.title}" with feedback: "${feedback}".`,
    createdAt: new Date().toISOString()
  });

  // Notify author
  db.notifications.unshift({
    id: `notif-${Date.now()}`,
    userId: post.authorId,
    type: 'system',
    title: "Article Changes Requested",
    message: `Your article "${post.title}" was sent back to draft by ${user.name}. Feedback: "${feedback}"`,
    read: false,
    link: post.id,
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.json({ success: true, post });
});

app.post('/api/admin/posts/:id/pin', (req, res) => {
  const db = loadDB();
  const { id } = req.params;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || (user.role !== UserRole.ADMIN && user.role !== UserRole.EDITOR)) {
    return res.status(403).json({ error: "Unauthorized. Admin or Editor role required." });
  }

  const postIndex = db.posts.findIndex(p => p.id === id);
  if (postIndex === -1) {
    return res.status(404).json({ error: "Post not found" });
  }

  const post = db.posts[postIndex];
  post.isPinned = !post.isPinned;

  // Log in audit logs
  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: post.isPinned ? "POST_PIN" : "POST_UNPIN",
    targetType: "Post",
    targetId: id,
    details: `${post.isPinned ? 'Pinned' : 'Unpinned'} post titled "${post.title}".`,
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.json({ success: true, post });
});

// Admin Newsletter Campaign Send
app.get('/api/admin/newsletter/subscribers', (req, res) => {
  const db = loadDB();
  res.json(db.subscribers);
});

app.get('/api/admin/newsletter/campaigns', (req, res) => {
  const db = loadDB();
  res.json(db.campaigns);
});

app.post('/api/admin/newsletter/campaigns', (req, res) => {
  const db = loadDB();
  const { title, content } = req.body;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || user.role !== UserRole.ADMIN) {
    return res.status(403).json({ error: "Admin only" });
  }

  const newCampaign: NewsletterCampaign = {
    id: `camp-${Date.now()}`,
    title,
    content,
    status: 'sent',
    sentAt: new Date().toISOString(),
    recipientsCount: db.subscribers.filter(s => s.status === 'subscribed').length
  };

  db.campaigns.unshift(newCampaign);

  db.auditLogs.unshift({
    id: `log-${Date.now()}`,
    userId: user.id,
    userName: user.name,
    userRole: user.role,
    action: "NEWSLETTER_SEND",
    targetType: "NewsletterCampaign",
    targetId: newCampaign.id,
    details: `Sent newsletter campaign "${title}" to ${newCampaign.recipientsCount} active subscribers.`,
    createdAt: new Date().toISOString()
  });

  saveDB(db);
  res.json(newCampaign);
});

// Analytics Dashboard APIs
app.get('/api/analytics/stats', (req, res) => {
  const db = loadDB();
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  // Calculate platform totals
  const totalViews = db.posts.reduce((acc, p) => acc + p.views, 0);
  const totalArticles = db.posts.length;
  const totalComments = db.comments.length;
  const totalUsers = db.users.length;
  const totalSubscribers = db.subscribers.filter(s => s.status === 'subscribed').length;

  // Monthly trends data (recharts)
  const trends = [
    { name: 'Jan', views: 800, articles: 2, comments: 5, subscribers: 50 },
    { name: 'Feb', views: 1200, articles: 3, comments: 10, subscribers: 110 },
    { name: 'Mar', views: 1900, articles: 4, comments: 18, subscribers: 190 },
    { name: 'Apr', views: 2400, articles: 5, comments: 25, subscribers: 240 },
    { name: 'May', views: 3100, articles: 5, comments: 32, subscribers: 290 },
    { name: 'Jun', views: 4200, articles: 6, comments: 45, subscribers: 350 },
  ];

  // Article distribution categories
  const categoryStats = db.categories.map(c => {
    const count = db.posts.filter(p => p.category.toLowerCase() === c.name.toLowerCase()).length;
    return { name: c.name, count };
  });

  res.json({
    totals: {
      views: totalViews,
      articles: totalArticles,
      comments: totalComments,
      users: totalUsers,
      subscribers: totalSubscribers,
      revenue: totalViews * 0.002 // Simulated author program partner payouts
    },
    trends,
    categoryStats
  });
});

// Category and Tag management
app.get('/api/categories', (req, res) => {
  const db = loadDB();
  res.json(db.categories);
});

app.post('/api/categories', (req, res) => {
  const db = loadDB();
  const { name, description } = req.body;
  const userId = req.headers['authorization'] as string;
  const user = db.users.find(u => u.id === userId);

  if (!user || (user.role !== UserRole.EDITOR && user.role !== UserRole.ADMIN)) {
    return res.status(403).json({ error: "Unauthorized" });
  }

  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const newCat: Category = {
    id: `cat-${Date.now()}`,
    name,
    slug,
    description: description || "",
    postCount: 0
  };

  db.categories.push(newCat);
  saveDB(db);
  res.status(210).json(newCat);
});

app.get('/api/tags', (req, res) => {
  const db = loadDB();
  res.json(db.tags);
});

// AI Writing Assistance Endpoints using Gemini
app.post('/api/ai/outline', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: "Gemini API key is not configured in Secrets." });
  }

  const { title, summary } = req.body;
  if (!title) return res.status(400).json({ error: "Title is required" });

  try {
    const prompt = `You are a professional blogging editor assistant. Generate a structured outline for an article titled "${title}" with the following summary/theme: "${summary || 'General deep dive'}". 
    Format the response as simple, elegant markdown with 3-4 sections and bullet subpoints. Do not add standard intro/outro meta-talk; just output the outline.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    res.json({ outline: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate outline." });
  }
});

app.post('/api/ai/suggest-tags', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: "Gemini API key is not configured in Secrets." });
  }

  const { title, content } = req.body;
  if (!title || !content) return res.status(400).json({ error: "Title and Content are required" });

  try {
    const prompt = `Analyze the blog title "${title}" and content snippet below to suggest 4-5 relevant tech/lifestyle tagging categories.
    Content: ${content.substring(0, 1000)}
    
    You must output a pure JSON array of strings representing tag names. Example: ["React 19", "UX Design", "Performance"]. Return only the JSON list, nothing else.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });

    const tags = JSON.parse(response.text || '[]');
    res.json({ tags });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Failed to suggest tags." });
  }
});

app.post('/api/ai/summarize', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: "Gemini API key is not configured in Secrets." });
  }

  const { title, content } = req.body;
  if (!content) return res.status(400).json({ error: "Content is required" });

  try {
    const prompt = `You are an expert SEO optimizer. Generate a highly engaging, scannable, and informative SEO meta description / summary for the article "${title || 'Untitled'}". 
    It should be at most 2 sentences (between 120 and 150 characters), designed to maximize organic search click-throughs. Direct output only.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
    });

    res.json({ summary: response.text?.trim() });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Failed to generate summary." });
  }
});

app.post('/api/ai/write-helper', async (req, res) => {
  if (!ai) {
    return res.status(503).json({ error: "Gemini API key is not configured in Secrets." });
  }

  const { prompt, currentParagraph } = req.body;
  if (!prompt) return res.status(400).json({ error: "Instruction prompt is required" });

  try {
    const promptInstructions = `You are a creative co-writer aiding a blogger. 
    Context of current draft: "${currentParagraph || '(empty draft)'}"
    Writing instruction: "${prompt}"
    
    Complete or expand the draft beautifully in a professional, warm, engaging blogging tone. Return only the new text block to insert, keeping it natural. No meta greetings.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: promptInstructions,
    });

    res.json({ text: response.text });
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    res.status(500).json({ error: error.message || "Failed to write." });
  }
});

// Vite Middleware for client SPA hot reload or build static asset serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // Serve index.html as fallback for any frontend routes
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Full-Stack Server] running on http://localhost:${PORT}`);
  });
}

startServer();
