import { useState, useCallback } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Image from '@tiptap/extension-image';
import {
  Bold, Italic, Strikethrough, List, ListOrdered, Heading1, Heading2,
  Quote, Code, ImageIcon, Plus, Trash2, Eye, EyeOff, Edit3,
  ChevronDown, ChevronUp, Bell, Mail,
} from 'lucide-react';
import PageHeader from '@/components/common/PageHeader';
import StatusBadge from '@/components/common/StatusBadge';
import { formatDate, generateId } from '@/lib/utils';
import toast from 'react-hot-toast';
import type { HeroBanner, BlogPost } from '@/types';

// ─── Mock data ─────────────────────────────────────────────────────────────────

const INITIAL_BANNERS: HeroBanner[] = [
  { id: 'b1', title: 'Discover the World', subtitle: 'Explore 10,000+ destinations', imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200', ctaText: 'Explore Now', ctaLink: '/destinations', isActive: true, sortOrder: 1, startDate: '2025-01-01', endDate: '2025-12-31', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
  { id: 'b2', title: 'Book a Local Guide', subtitle: 'Authentic experiences with verified guides', imageUrl: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200', ctaText: 'Find a Guide', ctaLink: '/guides', isActive: false, sortOrder: 2, startDate: '2025-03-01', endDate: '2025-09-30', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() },
];

const INITIAL_POSTS: BlogPost[] = [
  { id: 'p1', title: '10 Must-Visit Temples in Southeast Asia', slug: '10-must-visit-temples', content: '<p>A journey through the ancient temples...</p>', excerpt: 'Exploring the spiritual heart of Southeast Asia', status: 'published', author: 'Admin', tags: ['Asia', 'Culture', 'Temples'], featuredImage: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=800', publishedAt: '2025-02-14T08:00:00Z', createdAt: '2025-02-10T00:00:00Z', updatedAt: '2025-02-14T08:00:00Z' },
  { id: 'p2', title: 'Budget Travel Guide: Europe on $50/Day', slug: 'budget-europe-50-day', content: '<p>Traveling Europe on a budget is absolutely possible...</p>', excerpt: 'How to see Europe without breaking the bank', status: 'draft', author: 'Admin', tags: ['Europe', 'Budget', 'Tips'], featuredImage: '', publishedAt: '', createdAt: '2025-02-20T00:00:00Z', updatedAt: '2025-02-21T00:00:00Z' },
];

const FAQ_ITEMS = [
  { id: 'f1', q: 'How do I cancel a booking?', a: 'You can cancel from your booking history page up to 24 hours before the start date.', expanded: false },
  { id: 'f2', q: 'Are guides verified?', a: 'All guides undergo a 3-step verification process including identity check and capacity assessment.', expanded: false },
  { id: 'f3', q: 'What payment methods are accepted?', a: 'We accept Visa, Mastercard, PayPal, Google Pay, and Apple Pay.', expanded: false },
];

const PUSH_TEMPLATES = [
  { id: 'pt1', name: 'Booking Confirmed', title: 'Your booking is confirmed! 🎉', body: 'Your trip to {{destination}} is confirmed for {{date}}.', active: true },
  { id: 'pt2', name: 'Review Reminder', title: 'How was your trip?', body: 'Share your experience at {{destination}} and earn 50 loyalty points!', active: true },
  { id: 'pt3', name: 'Price Drop Alert', title: 'Price drop! ✨', body: '{{destination}} is now {{discount}}% cheaper. Book now!', active: false },
];

// ─── Editor toolbar ───────────────────────────────────────────────────────────

function EditorToolbar({ editor }: { editor: ReturnType<typeof useEditor> }) {
  if (!editor) return null;
  const btn = (action: () => boolean, isActive: boolean, title: string, icon: React.ReactNode) => (
    <button
      key={title}
      className="btn btn-ghost btn-sm"
      style={{ padding: '4px 6px', color: isActive ? 'var(--color-brand)' : undefined }}
      onClick={() => action()}
      title={title}
      type="button"
    >
      {icon}
    </button>
  );
  return (
    <div style={{ display: 'flex', gap: 2, padding: '8px 10px', borderBottom: '1px solid var(--color-border)', flexWrap: 'wrap' }}>
      {btn(() => editor.chain().focus().toggleBold().run(), editor.isActive('bold'), 'Bold', <Bold size={14} />)}
      {btn(() => editor.chain().focus().toggleItalic().run(), editor.isActive('italic'), 'Italic', <Italic size={14} />)}
      {btn(() => editor.chain().focus().toggleStrike().run(), editor.isActive('strike'), 'Strikethrough', <Strikethrough size={14} />)}
      <div style={{ width: 1, background: 'var(--color-border)', margin: '2px 4px' }} />
      {btn(() => editor.chain().focus().toggleHeading({ level: 1 }).run(), editor.isActive('heading', { level: 1 }), 'H1', <Heading1 size={14} />)}
      {btn(() => editor.chain().focus().toggleHeading({ level: 2 }).run(), editor.isActive('heading', { level: 2 }), 'H2', <Heading2 size={14} />)}
      <div style={{ width: 1, background: 'var(--color-border)', margin: '2px 4px' }} />
      {btn(() => editor.chain().focus().toggleBulletList().run(), editor.isActive('bulletList'), 'Bullet List', <List size={14} />)}
      {btn(() => editor.chain().focus().toggleOrderedList().run(), editor.isActive('orderedList'), 'Ordered List', <ListOrdered size={14} />)}
      {btn(() => editor.chain().focus().toggleBlockquote().run(), editor.isActive('blockquote'), 'Quote', <Quote size={14} />)}
      {btn(() => editor.chain().focus().toggleCode().run(), editor.isActive('code'), 'Code', <Code size={14} />)}
      <div style={{ width: 1, background: 'var(--color-border)', margin: '2px 4px' }} />
      <button
        className="btn btn-ghost btn-sm"
        style={{ padding: '4px 6px' }}
        type="button"
        title="Insert Image"
        onClick={() => {
          const url = window.prompt('Image URL:');
          if (url) editor.chain().focus().setImage({ src: url }).run();
        }}
      >
        <ImageIcon size={14} />
      </button>
    </div>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

const CMS_TABS = ['banners', 'blog', 'push', 'faq'] as const;
type CMSTab = typeof CMS_TABS[number];

export default function CMSPage() {
  const [activeTab, setActiveTab] = useState<CMSTab>('banners');
  const [banners, setBanners] = useState<HeroBanner[]>(INITIAL_BANNERS);
  const [posts, setPosts] = useState<BlogPost[]>(INITIAL_POSTS);
  const [faqs, setFaqs] = useState(FAQ_ITEMS);
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [editingBanner, setEditingBanner] = useState<HeroBanner | null>(null);
  const [bannerForm, setBannerForm] = useState<Partial<HeroBanner>>({});

  const editor = useEditor({
    extensions: [StarterKit, Image],
    content: editingPost?.content ?? '<p>Start writing…</p>',
    editorProps: {
      attributes: { class: 'tiptap-editor' },
    },
  });

  const openBlogEditor = useCallback((post?: BlogPost) => {
    const p = post ?? { id: generateId(), title: '', slug: '', content: '', excerpt: '', status: 'draft', author: 'Admin', tags: [], featuredImage: '', publishedAt: '', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as BlogPost;
    setEditingPost(p);
    editor?.commands.setContent(p.content || '<p>Start writing…</p>');
  }, [editor]);

  const saveBlogPost = useCallback(() => {
    if (!editingPost || !editor) return;
    const html = editor.getHTML();
    const updated = { ...editingPost, content: html, updatedAt: new Date().toISOString() };
    setPosts(ps => ps.some(p => p.id === updated.id) ? ps.map(p => p.id === updated.id ? updated : p) : [...ps, updated]);
    setEditingPost(null);
    toast.success('Post saved');
  }, [editingPost, editor]);

  const toggleBannerActive = (id: string) => {
    setBanners(bs => bs.map(b => b.id === id ? { ...b, isActive: !b.isActive } : b));
  };

  const toggleFaq = (id: string) => {
    setFaqs(fs => fs.map(f => f.id === id ? { ...f, expanded: !f.expanded } : f));
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <PageHeader
        title="Content Management"
        subtitle="Manage banners, blog posts, push templates, and FAQs"
      />

      <div className="tabs-list">
        {CMS_TABS.map(t => (
          <button key={t} className={`tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)} style={{ textTransform: 'capitalize' }}>
            {t === 'push' ? 'Push Templates' : t === 'faq' ? 'FAQs' : t}
          </button>
        ))}
      </div>

      {/* ── BANNERS ────────────────────────────────────────────────────── */}
      {activeTab === 'banners' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary btn-sm" onClick={() => {
              setBannerForm({ title: '', subtitle: '', imageUrl: '', ctaText: '', ctaLink: '', isActive: true, sortOrder: banners.length + 1, startDate: '', endDate: '' });
              setEditingBanner({ id: generateId() } as HeroBanner);
            }}>
              <Plus size={14} /> New Banner
            </button>
          </div>

          {banners.map(banner => (
            <div key={banner.id} className="card" style={{ overflow: 'hidden' }}>
              <div style={{ position: 'relative', height: 160, overflow: 'hidden', background: 'var(--color-bg-elevated)' }}>
                <img src={banner.imageUrl} alt={banner.title} style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: banner.isActive ? 1 : 0.4 }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to right, rgba(0,0,0,0.6), transparent)', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', padding: 20 }}>
                  <div style={{ fontSize: '1.25rem', fontWeight: 800, color: '#fff' }}>{banner.title}</div>
                  <div style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.75)' }}>{banner.subtitle}</div>
                </div>
                <div style={{ position: 'absolute', top: 12, right: 12, display: 'flex', gap: 6 }}>
                  <StatusBadge status={banner.isActive ? 'active' : 'inactive'} />
                </div>
              </div>
              <div style={{ padding: '12px 16px', display: 'flex', alignItems: 'center', gap: 10, borderTop: '1px solid var(--color-border)' }}>
                <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', flex: 1 }}>
                  CTA: <strong style={{ color: 'var(--color-text-primary)' }}>{banner.ctaText}</strong> → {banner.ctaLink}
                  {banner.startDate && ` · ${formatDate(banner.startDate)} – ${formatDate(banner.endDate)}`}
                </span>
                <button className="btn btn-ghost btn-sm" onClick={() => toggleBannerActive(banner.id)} title={banner.isActive ? 'Deactivate' : 'Activate'}>
                  {banner.isActive ? <EyeOff size={14} /> : <Eye size={14} />}
                </button>
                <button className="btn btn-ghost btn-sm" onClick={() => toast('Banner editor: click New Banner to design')}>
                  <Edit3 size={14} />
                </button>
                <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => { setBanners(bs => bs.filter(b => b.id !== banner.id)); toast.success('Banner deleted'); }}>
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}

          {/* New banner form */}
          {editingBanner && (
            <div className="modal-overlay" onClick={() => setEditingBanner(null)}>
              <div className="modal" style={{ width: 520 }} onClick={e => e.stopPropagation()}>
                <div className="modal-header">
                  <h3 className="modal-title">New Hero Banner</h3>
                  <button className="btn btn-ghost btn-sm" onClick={() => setEditingBanner(null)}>×</button>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  {[
                    { label: 'Title', key: 'title', placeholder: 'Banner headline' },
                    { label: 'Subtitle', key: 'subtitle', placeholder: 'Supporting text' },
                    { label: 'Image URL', key: 'imageUrl', placeholder: 'https://...' },
                    { label: 'CTA Text', key: 'ctaText', placeholder: 'Explore Now' },
                    { label: 'CTA Link', key: 'ctaLink', placeholder: '/destinations' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="label">{f.label}</label>
                      <input
                        className="input"
                        value={(bannerForm as Record<string, string>)[f.key] ?? ''}
                        onChange={e => setBannerForm(bf => ({ ...bf, [f.key]: e.target.value }))}
                        placeholder={f.placeholder}
                      />
                    </div>
                  ))}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                      <label className="label">Start Date</label>
                      <input className="input" type="date" value={bannerForm.startDate ?? ''} onChange={e => setBannerForm(bf => ({ ...bf, startDate: e.target.value }))} />
                    </div>
                    <div>
                      <label className="label">End Date</label>
                      <input className="input" type="date" value={bannerForm.endDate ?? ''} onChange={e => setBannerForm(bf => ({ ...bf, endDate: e.target.value }))} />
                    </div>
                  </div>
                </div>
                <div className="modal-footer">
                  <button className="btn btn-ghost" onClick={() => setEditingBanner(null)}>Cancel</button>
                  <button className="btn btn-primary" onClick={() => {
                    const nb: HeroBanner = { ...editingBanner, ...bannerForm, isActive: true, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } as HeroBanner;
                    setBanners(bs => [...bs, nb]);
                    setEditingBanner(null);
                    toast.success('Banner created');
                  }}>
                    Create
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── BLOG ────────────────────────────────────────────────────────── */}
      {activeTab === 'blog' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {!editingPost ? (
            <>
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary btn-sm" onClick={() => openBlogEditor()}>
                  <Plus size={14} /> New Post
                </button>
              </div>
              {posts.map(post => (
                <div key={post.id} className="card" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{post.title || 'Untitled'}</div>
                    <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 3 }}>{post.excerpt}</div>
                    <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
                      {post.tags.map(t => <span key={t} className="badge badge-blue" style={{ fontSize: '0.65rem' }}>{t}</span>)}
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <StatusBadge status={post.status} />
                    <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>{formatDate(post.updatedAt)}</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => openBlogEditor(post)}><Edit3 size={14} /></button>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--color-danger)' }} onClick={() => { setPosts(ps => ps.filter(p => p.id !== post.id)); toast.success('Post deleted'); }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}
            </>
          ) : (
            <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
              {/* Editor header */}
              <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--color-border)', display: 'flex', alignItems: 'center', gap: 12 }}>
                <input
                  className="input"
                  style={{ flex: 1, fontSize: '1rem', fontWeight: 600, background: 'transparent', border: 'none', padding: '4px 0' }}
                  value={editingPost.title}
                  onChange={e => setEditingPost(p => p ? { ...p, title: e.target.value } : null)}
                  placeholder="Post title..."
                />
                <select
                  className="input"
                  style={{ width: 120 }}
                  value={editingPost.status}
                  onChange={e => setEditingPost(p => p ? { ...p, status: e.target.value as BlogPost['status'] } : null)}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
                <button className="btn btn-ghost btn-sm" onClick={() => setEditingPost(null)}>Cancel</button>
                <button className="btn btn-primary btn-sm" onClick={saveBlogPost}>Save</button>
              </div>
              {/* Toolbar */}
              <EditorToolbar editor={editor} />
              {/* TipTap editor area */}
              <div style={{ minHeight: 400, padding: '0 4px' }}>
                <EditorContent editor={editor} />
              </div>
              {/* Excerpt + tags */}
              <div style={{ padding: '14px 20px', borderTop: '1px solid var(--color-border)', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                <div>
                  <label className="label">Excerpt</label>
                  <input className="input" value={editingPost.excerpt} onChange={e => setEditingPost(p => p ? { ...p, excerpt: e.target.value } : null)} />
                </div>
                <div>
                  <label className="label">Tags (comma-separated)</label>
                  <input className="input" value={editingPost.tags.join(', ')} onChange={e => setEditingPost(p => p ? { ...p, tags: e.target.value.split(',').map(s => s.trim()).filter(Boolean) } : null)} />
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── PUSH TEMPLATES ─────────────────────────────────────────────── */}
      {activeTab === 'push' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {PUSH_TEMPLATES.map(tmpl => (
            <div key={tmpl.id} className="card" style={{ padding: '16px 20px', display: 'flex', gap: 14, alignItems: 'flex-start' }}>
              <div style={{ width: 36, height: 36, borderRadius: 9, background: tmpl.active ? 'rgba(59,130,246,0.1)' : 'var(--color-bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Bell size={15} color={tmpl.active ? 'var(--color-brand)' : 'var(--color-text-muted)'} />
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{tmpl.name}</div>
                <div style={{ fontSize: '0.875rem', color: 'var(--color-text-secondary)', marginTop: 3 }}><strong>{tmpl.title}</strong></div>
                <div style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)', marginTop: 4, fontFamily: 'var(--font-mono)' }}>{tmpl.body}</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <StatusBadge status={tmpl.active ? 'active' : 'inactive'} />
                <button className="btn btn-ghost btn-sm" onClick={() => toast('Push template editor in development')}><Edit3 size={14} /></button>
              </div>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary btn-sm" onClick={() => toast('New push template added')}>
              <Plus size={14} /> Add Template
            </button>
          </div>
        </div>
      )}

      {/* ── FAQs ────────────────────────────────────────────────────────── */}
      {activeTab === 'faq' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {faqs.map(faq => (
            <div key={faq.id} className="card" style={{ overflow: 'hidden' }}>
              <button
                style={{ width: '100%', padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--color-text-primary)', textAlign: 'left' }}
                onClick={() => toggleFaq(faq.id)}
              >
                <span style={{ fontWeight: 600, fontSize: '0.9375rem' }}>{faq.q}</span>
                {faq.expanded ? <ChevronUp size={16} color="var(--color-text-muted)" /> : <ChevronDown size={16} color="var(--color-text-muted)" />}
              </button>
              {faq.expanded && (
                <div style={{ padding: '0 18px 14px', borderTop: '1px solid var(--color-border)' }}>
                  <textarea
                    className="input"
                    rows={3}
                    defaultValue={faq.a}
                    style={{ marginTop: 10, resize: 'vertical' }}
                    onBlur={e => { setFaqs(fs => fs.map(f => f.id === faq.id ? { ...f, a: e.target.value } : f)); toast.success('FAQ saved'); }}
                  />
                </div>
              )}
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button className="btn btn-primary btn-sm" onClick={() => {
              setFaqs(fs => [...fs, { id: generateId(), q: 'New question?', a: 'Answer here.', expanded: true }]);
            }}>
              <Plus size={14} /> Add FAQ
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
