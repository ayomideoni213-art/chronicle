/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { Sparkles, Eye, Code, Save, Send, AlertCircle, FileText, Globe, Check, Tag } from 'lucide-react';
import { User, Category } from '../types';

interface RichTextEditorProps {
  currentUser: User;
  categories: Category[];
  editingPostId?: string | null;
  onPostSaved: () => void;
  onNavigate: (view: string, arg?: string) => void;
}

export default function RichTextEditor({
  currentUser,
  categories,
  editingPostId,
  onPostSaved,
  onNavigate,
}: RichTextEditorProps) {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Engineering');
  const [coverImage, setCoverImage] = useState('https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800');
  const [tagsString, setTagsString] = useState('');
  const [status, setStatus] = useState<'draft' | 'pending'>('draft');

  // AI Assistant Drawer state
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [aiFeedback, setAiFeedback] = useState('');
  const [previewMode, setPreviewMode] = useState<'edit' | 'preview'>('edit');

  // Load post details if editing an existing article
  useState(() => {
    if (editingPostId) {
      fetch(`/api/posts/${editingPostId}`)
        .then((res) => res.json())
        .then((p) => {
          setTitle(p.title);
          setSummary(p.summary);
          setContent(p.content);
          setCategory(p.category);
          setCoverImage(p.coverImage);
          setTagsString(p.tags.join(', '));
          setStatus(p.status === 'published' ? 'draft' : p.status); // Default to saving as draft
        })
        .catch(console.error);
    }
  });

  const getSlug = () => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');
  };

  const handleSavePost = async (e: FormEvent) => {
    e.preventDefault();

    const tags = tagsString
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    const postPayload = {
      title,
      summary,
      content,
      category,
      tags,
      coverImage,
      status, // 'draft' or 'pending'
    };

    try {
      const url = editingPostId ? `/api/posts/${editingPostId}` : '/api/posts';
      const method = editingPostId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'authorization': currentUser.id,
        },
        body: JSON.stringify(postPayload),
      });

      if (res.ok) {
        onPostSaved();
      } else {
        const err = await res.json();
        alert(err.error || 'Failed to save publication.');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // AI Assistant triggers
  const triggerAIGenerateOutline = async () => {
    if (!title) {
      setAiFeedback('Please enter an article title first to guide the AI Outline creation.');
      return;
    }
    setAiLoading(true);
    setAiFeedback('');
    try {
      const res = await fetch('/api/ai/outline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, summary }),
      });
      const data = await res.json();
      if (data.outline) {
        setContent((prev) => prev + '\n\n' + data.outline);
        setAiFeedback('Outline generated successfully and appended to the Content editor!');
      } else {
        setAiFeedback(data.error || 'Gemini outline generation failed.');
      }
    } catch (err) {
      setAiFeedback('Failed to reach Gemini server. Is the API Key configured?');
    } finally {
      setAiLoading(false);
    }
  };

  const triggerAISuggestTags = async () => {
    if (!content) {
      setAiFeedback('Please write some content first to let the AI analyze keywords.');
      return;
    }
    setAiLoading(true);
    setAiFeedback('');
    try {
      const res = await fetch('/api/ai/suggest-tags', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      });
      const data = await res.json();
      if (data.tags) {
        setTagsString(data.tags.join(', '));
        setAiFeedback('Recommended tags filled successfully!');
      } else {
        setAiFeedback(data.error || 'Gemini tag recommendation failed.');
      }
    } catch (err) {
      setAiFeedback('Failed to reach Gemini server.');
    } finally {
      setAiLoading(false);
    }
  };

  const triggerAISummarize = async () => {
    if (!content) {
      setAiFeedback('Content is required for AI to generate a summarized meta description.');
      return;
    }
    setAiLoading(true);
    setAiFeedback('');
    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, content }),
      });
      const data = await res.json();
      if (data.summary) {
        setSummary(data.summary);
        setAiFeedback('SEO Summary optimized and filled successfully!');
      } else {
        setAiFeedback(data.error || 'Gemini SEO summary helper failed.');
      }
    } catch (err) {
      setAiFeedback('Failed to reach Gemini server.');
    } finally {
      setAiLoading(false);
    }
  };

  const triggerAIWriteHelper = async () => {
    if (!aiPrompt.trim()) {
      setAiFeedback('Please describe what you want the AI Writer to write.');
      return;
    }
    setAiLoading(true);
    setAiFeedback('');
    try {
      const res = await fetch('/api/ai/write-helper', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: aiPrompt, currentParagraph: content }),
      });
      const data = await res.json();
      if (data.text) {
        setContent((prev) => prev + '\n\n' + data.text);
        setAiPrompt('');
        setAiFeedback('Content successfully generated and appended!');
      } else {
        setAiFeedback(data.error || 'Gemini writing assistant failed.');
      }
    } catch (err) {
      setAiFeedback('Failed to reach Gemini server.');
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 select-none">
      
      {/* CMS Page title bar */}
      <div className="flex items-center justify-between border-b border-charcoal-100 dark:border-charcoal-800 pb-5 mb-8">
        <div>
          <h2 className="text-xl font-display font-bold text-charcoal-900 dark:text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            <span>{editingPostId ? 'Edit Article Draft' : 'Create Article Draft'}</span>
          </h2>
          <p className="text-xs text-charcoal-400 dark:text-charcoal-400 mt-0.5">
            Craft deep narratives with help from our real-time Gemini AI Editor Suite.
          </p>
        </div>

        {/* View toggle */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPreviewMode('edit')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              previewMode === 'edit'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 shadow'
                : 'bg-charcoal-50 text-charcoal-500 hover:bg-charcoal-100 dark:bg-charcoal-800/40 dark:text-charcoal-300'
            }`}
          >
            <Code className="w-3.5 h-3.5" /> Editor
          </button>
          <button
            onClick={() => setPreviewMode('preview')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-all ${
              previewMode === 'preview'
                ? 'bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 shadow'
                : 'bg-charcoal-50 text-charcoal-500 hover:bg-charcoal-100 dark:bg-charcoal-800/40 dark:text-charcoal-300'
            }`}
          >
            <Eye className="w-3.5 h-3.5" /> Live Preview
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left/Middle Column: Content Editor Form */}
        <div className="lg:col-span-2">
          {previewMode === 'edit' ? (
            <form onSubmit={handleSavePost} className="space-y-5">
              <div className="bg-white rounded-xl border border-charcoal-100 p-5 shadow-sm dark:bg-charcoal-900/40 dark:border-charcoal-800/50 space-y-4">
                
                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-charcoal-400 uppercase tracking-wider mb-1.5">
                    Article Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Master React 19 Action hooks..."
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-charcoal-50/50 border border-charcoal-100 rounded-xl p-3 text-sm text-charcoal-900 placeholder-charcoal-400 focus:outline-none focus:bg-white dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white"
                  />
                </div>

                {/* Cover image link */}
                <div>
                  <label className="block text-xs font-semibold text-charcoal-400 uppercase tracking-wider mb-1.5">
                    Cover Image URL
                  </label>
                  <input
                    type="text"
                    placeholder="Paste an Unsplash image URL..."
                    value={coverImage}
                    onChange={(e) => setCoverImage(e.target.value)}
                    className="w-full bg-charcoal-50/50 border border-charcoal-100 rounded-xl p-3 text-xs text-charcoal-900 placeholder-charcoal-400 focus:outline-none focus:bg-white dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white font-mono"
                  />
                </div>

                {/* Category & Tags Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-charcoal-400 uppercase tracking-wider mb-1.5">
                      Publication Category
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full bg-charcoal-50/50 border border-charcoal-100 rounded-xl p-3 text-xs text-charcoal-900 focus:outline-none focus:bg-white dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white capitalize"
                    >
                      {categories.map((c) => (
                        <option key={c.id} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-charcoal-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                      <span>Article Tags</span>
                      <span className="text-[9px] lowercase font-normal text-charcoal-400">comma-separated</span>
                    </label>
                    <input
                      type="text"
                      placeholder="React 19, Tailwind, System Design"
                      value={tagsString}
                      onChange={(e) => setTagsString(e.target.value)}
                      className="w-full bg-charcoal-50/50 border border-charcoal-100 rounded-xl p-3 text-xs text-charcoal-900 placeholder-charcoal-400 focus:outline-none focus:bg-white dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white"
                    />
                  </div>
                </div>

                {/* Summary */}
                <div>
                  <label className="block text-xs font-semibold text-charcoal-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                    <span>SEO Meta Summary</span>
                    <span className="text-[9px] lowercase font-normal text-charcoal-400">120-150 characters ideal</span>
                  </label>
                  <textarea
                    rows={2}
                    placeholder="Short meta summary describing the key takeaways of your publication..."
                    value={summary}
                    onChange={(e) => setSummary(e.target.value)}
                    className="w-full bg-charcoal-50/50 border border-charcoal-100 rounded-xl p-3 text-xs text-charcoal-900 placeholder-charcoal-400 focus:outline-none focus:bg-white dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white"
                  />
                </div>

                {/* Content body */}
                <div>
                  <label className="block text-xs font-semibold text-charcoal-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                    <span>Content Body (Markdown Supported)</span>
                    <span className="text-[9px] lowercase font-mono text-charcoal-400">Use ## for Headers, ``` for Code</span>
                  </label>
                  <textarea
                    rows={12}
                    required
                    placeholder="Write your editorial piece here..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    className="w-full bg-charcoal-50/50 border border-charcoal-100 rounded-xl p-3 text-xs text-charcoal-900 placeholder-charcoal-400 focus:outline-none focus:bg-white dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white font-mono leading-relaxed"
                  />
                </div>

              </div>

              {/* Status Save controller bar */}
              <div className="bg-charcoal-900 text-white rounded-xl p-4 dark:bg-charcoal-800/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-semibold">Ready to post?</span>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as any)}
                    className="bg-charcoal-800 border border-charcoal-700 text-xs px-2 py-1 rounded focus:outline-none dark:bg-charcoal-700 dark:border-charcoal-600 capitalize text-white"
                  >
                    <option value="draft">Save Draft</option>
                    <option value="pending">Submit Review Queue</option>
                  </select>
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onNavigate('home')}
                    className="text-xs text-charcoal-400 hover:text-white px-3 py-1.5 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="bg-white text-charcoal-900 hover:bg-charcoal-100 text-xs font-semibold px-4 py-1.5 rounded-lg flex items-center gap-1.5 cursor-pointer shadow"
                  >
                    <Save className="w-3.5 h-3.5" /> Save Publication
                  </button>
                </div>
              </div>
            </form>
          ) : (
            /* Live Preview Layout */
            <div className="bg-white rounded-xl border border-charcoal-100 p-6 shadow-sm dark:bg-charcoal-900/40 dark:border-charcoal-800/50 min-h-[500px]">
              <div className="text-center mb-8 max-w-xl mx-auto">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-charcoal-50 border text-[10px] text-charcoal-600 dark:bg-charcoal-800 dark:text-charcoal-300 font-semibold mb-3 uppercase font-sans">
                  {category}
                </span>
                <h1 className="text-2xl sm:text-3xl font-display font-bold tracking-tight text-charcoal-900 dark:text-white mb-4">
                  {title || 'Untitled Publication'}
                </h1>
                <div className="flex items-center justify-center gap-4 text-[10px] font-mono text-charcoal-400 uppercase">
                  <span>Author: {currentUser.name}</span>
                  <span>•</span>
                  <span>Draft Preview</span>
                </div>
              </div>

              {coverImage && (
                <img src={coverImage} alt="Cover" className="w-full h-64 object-cover rounded-lg mb-8" />
              )}

              <div className="prose dark:prose-invert max-w-none text-xs sm:text-sm text-charcoal-700 dark:text-charcoal-300 space-y-4">
                {content ? (
                  content.split('\n\n').map((para, i) => (
                    <p key={i} className="leading-relaxed">
                      {para}
                    </p>
                  ))
                ) : (
                  <p className="text-center py-20 text-charcoal-400 italic">No content written yet.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Side Panel: AI Writing Partner and SEO Live Sandbox */}
        <div className="space-y-6">
          
          {/* 1. AI Writing Partner Card (SERVER-SIDE GEMINI API) */}
          <div className="bg-white rounded-xl border border-charcoal-100 p-5 shadow-sm dark:bg-charcoal-900/40 dark:border-charcoal-800/50">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-4.5 h-4.5 text-amber-500 animate-pulse" />
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white">
                Gemini AI Editorial Copilot
              </h3>
            </div>

            <p className="text-[11px] text-charcoal-400 dark:text-charcoal-400 leading-relaxed mb-4">
              Use our proxy-guarded server-side Gemini 3.5 AI system to write outlines, generate optimized descriptions, or expand blocks in 1-click.
            </p>

            {/* Quick Actions */}
            <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-2 mb-4">
              <button
                type="button"
                disabled={aiLoading}
                onClick={triggerAIGenerateOutline}
                className="w-full text-left p-2.5 rounded-lg border border-charcoal-100 hover:border-amber-200 hover:bg-amber-50/20 text-xs font-semibold text-charcoal-700 dark:border-charcoal-800 dark:text-charcoal-300 dark:hover:border-amber-900 cursor-pointer flex items-center justify-between"
              >
                <span>Generate Article Outline</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </button>

              <button
                type="button"
                disabled={aiLoading}
                onClick={triggerAISummarize}
                className="w-full text-left p-2.5 rounded-lg border border-charcoal-100 hover:border-amber-200 hover:bg-amber-50/20 text-xs font-semibold text-charcoal-700 dark:border-charcoal-800 dark:text-charcoal-300 dark:hover:border-amber-900 cursor-pointer flex items-center justify-between"
              >
                <span>Optimize SEO Summary</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </button>

              <button
                type="button"
                disabled={aiLoading}
                onClick={triggerAISuggestTags}
                className="w-full text-left p-2.5 rounded-lg border border-charcoal-100 hover:border-amber-200 hover:bg-amber-50/20 text-xs font-semibold text-charcoal-700 dark:border-charcoal-800 dark:text-charcoal-300 dark:hover:border-amber-900 cursor-pointer flex items-center justify-between"
              >
                <span>Suggest Keyword Tags</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
              </button>
            </div>

            {/* Writing expand prompter */}
            <div className="border-t border-charcoal-50 dark:border-charcoal-800 pt-4 mb-4">
              <label className="block text-[10px] font-mono text-charcoal-400 mb-1.5 uppercase">
                Creative Writing Assistant prompt
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Write a paragraph explaining CSS Grid advantages..."
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  className="flex-1 bg-charcoal-50 border border-charcoal-100 rounded-lg p-2 text-xs focus:outline-none dark:bg-charcoal-800/40 dark:border-charcoal-700/60 dark:text-white"
                />
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={triggerAIWriteHelper}
                  className="bg-charcoal-900 text-white dark:bg-white dark:text-charcoal-900 text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer flex items-center gap-1"
                >
                  Write
                </button>
              </div>
            </div>

            {/* AI Response feedback */}
            {aiLoading && (
              <div className="flex items-center gap-2 py-2 text-xs text-charcoal-400">
                <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-amber-500" />
                <span>Consulting Gemini Server...</span>
              </div>
            )}

            {aiFeedback && (
              <div className="p-3 bg-charcoal-50 rounded-lg border border-charcoal-100 dark:bg-charcoal-800/30 dark:border-charcoal-700/60 text-xs text-charcoal-600 dark:text-charcoal-300 flex gap-2 items-start leading-relaxed">
                <AlertCircle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <span>{aiFeedback}</span>
              </div>
            )}
          </div>

          {/* 2. SEO Meta Preview Sandbox Card */}
          <div className="bg-white rounded-xl border border-charcoal-100 p-5 shadow-sm dark:bg-charcoal-900/40 dark:border-charcoal-800/50 space-y-4">
            <div className="flex items-center gap-2 border-b border-charcoal-50 dark:border-charcoal-800 pb-2.5">
              <Globe className="w-4.5 h-4.5 text-blue-500" />
              <h3 className="text-sm font-bold text-charcoal-900 dark:text-white">
                SEO & Open Graph Sandbox
              </h3>
            </div>

            {/* Dynamic slug generator */}
            <div>
              <span className="text-[9px] font-mono text-charcoal-400 uppercase">Live Canonical URL Slug</span>
              <div className="text-xs text-charcoal-400 font-mono mt-1 break-all bg-charcoal-50 dark:bg-charcoal-800/40 p-2.5 rounded-lg border border-charcoal-100/50 dark:border-charcoal-800/30">
                https://chronicle.com/blog/{getSlug() || 'your-title-slug'}
              </div>
            </div>

            {/* Open Graph Card Mock */}
            <div className="border-t border-charcoal-50 dark:border-charcoal-800 pt-4">
              <span className="text-[9px] font-mono text-charcoal-400 uppercase block mb-2">Social Share Snippet Preview</span>
              <div className="rounded-lg border border-charcoal-100 overflow-hidden bg-charcoal-50/40 dark:border-charcoal-800 dark:bg-charcoal-800/30">
                {coverImage && (
                  <img src={coverImage} alt="Cover Preview" className="w-full h-28 object-cover border-b" />
                )}
                <div className="p-3">
                  <span className="text-[9px] font-mono text-charcoal-400 uppercase">CHRONICLE.COM</span>
                  <h4 className="text-xs font-bold text-charcoal-900 dark:text-white leading-tight mt-1 line-clamp-1">
                    {title || 'Your publication title placeholder'}
                  </h4>
                  <p className="text-[10px] text-charcoal-400 dark:text-charcoal-300 mt-1 line-clamp-2 leading-relaxed">
                    {summary || 'Your summary description will display here when shared on Twitter, Facebook, or LinkedIn feeds.'}
                  </p>
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
