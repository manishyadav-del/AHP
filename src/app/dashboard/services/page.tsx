'use client';

import React, { useEffect, useState, useCallback, useRef } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

/* ─────────────────────────────── Types ─────────────────────────────── */
interface Service {
  id: string;
  title: string;
  description?: string;
  image?: string;
  ctaText?: string;
  ctaLink?: string;
  sortOrder?: number;
  isVisible?: boolean;
}

const EMPTY_FORM: Omit<Service, 'id'> = {
  title: '',
  description: '',
  image: '',
  ctaText: '',
  ctaLink: '',
  sortOrder: 0,
  isVisible: true,
};

/* ─────────────────────────────── Styles ────────────────────────────── */
const S = {
  container: {
    padding: '2rem',
    maxWidth: '1200px',
    margin: '0 auto',
    fontFamily: "'Inter', sans-serif",
  } as React.CSSProperties,

  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: '2rem',
    flexWrap: 'wrap' as const,
    gap: '1rem',
  },

  title: {
    fontSize: '1.75rem',
    fontWeight: 800,
    background: 'linear-gradient(135deg, #4ccbc4, #2fa39a)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    margin: 0,
  } as React.CSSProperties,

  addBtn: {
    padding: '0.65rem 1.4rem',
    background: 'linear-gradient(135deg, #4ccbc4, #2fa39a)',
    color: '#fff',
    border: 'none',
    borderRadius: '0.6rem',
    fontWeight: 700,
    fontSize: '0.95rem',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    boxShadow: '0 4px 14px rgba(76,203,196,0.35)',
    transition: 'transform 0.15s, box-shadow 0.15s',
  } as React.CSSProperties,

  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '1.5rem',
  } as React.CSSProperties,

  card: (hovered: boolean): React.CSSProperties => ({
    background: '#fff',
    borderRadius: '1rem',
    border: `1.5px solid ${hovered ? '#4ccbc4' : '#e5e7eb'}`,
    boxShadow: hovered ? '0 8px 28px rgba(76,203,196,0.18)' : '0 2px 8px rgba(0,0,0,0.06)',
    transform: hovered ? 'translateY(-4px)' : 'translateY(0)',
    transition: 'all 0.2s ease',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
  }),

  cardBanner: (img?: string): React.CSSProperties => ({
    height: '120px',
    background: img
      ? `url(${img}) center/cover no-repeat`
      : 'linear-gradient(135deg, #e0fafa 0%, #b2eeeb 100%)',
    display: img ? undefined : 'flex',
    alignItems: img ? undefined : 'center',
    justifyContent: img ? undefined : 'center',
    fontSize: '2.5rem',
  }),

  cardBody: {
    padding: '1.25rem 1.5rem 1.5rem',
    display: 'flex',
    flexDirection: 'column',
    gap: '0.5rem',
    flex: 1,
  } as React.CSSProperties,

  cardTitle: {
    fontSize: '1.05rem',
    fontWeight: 700,
    color: '#111827',
    margin: 0,
  } as React.CSSProperties,

  cardDesc: {
    color: '#6b7280',
    fontSize: '0.875rem',
    lineHeight: 1.6,
    margin: 0,
    flex: 1,
    overflow: 'hidden',
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
  } as React.CSSProperties,

  badge: (visible: boolean): React.CSSProperties => ({
    alignSelf: 'flex-start',
    padding: '0.2rem 0.65rem',
    borderRadius: '999px',
    fontSize: '0.75rem',
    fontWeight: 600,
    background: visible ? '#ecfdf5' : '#f3f4f6',
    color: visible ? '#065f46' : '#6b7280',
  }),

  actions: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '0.75rem',
  } as React.CSSProperties,

  editBtn: {
    flex: 1,
    padding: '0.45rem 0',
    background: 'linear-gradient(135deg, #4ccbc4, #2fa39a)',
    color: '#fff',
    border: 'none',
    borderRadius: '0.5rem',
    fontWeight: 600,
    fontSize: '0.85rem',
    cursor: 'pointer',
    transition: 'opacity 0.15s',
  } as React.CSSProperties,

  deleteBtn: {
    flex: 1,
    padding: '0.45rem 0',
    background: '#fef2f2',
    color: '#dc2626',
    border: '1.5px solid #fecaca',
    borderRadius: '0.5rem',
    fontWeight: 600,
    fontSize: '0.85rem',
    cursor: 'pointer',
    transition: 'background 0.15s',
  } as React.CSSProperties,

  /* Modal */
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.5)',
    backdropFilter: 'blur(4px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '1rem',
  } as React.CSSProperties,

  modal: {
    background: '#fff',
    borderRadius: '1.25rem',
    padding: '2rem',
    width: '100%',
    maxWidth: '560px',
    maxHeight: '90vh',
    overflowY: 'auto',
    boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
  } as React.CSSProperties,

  modalTitle: {
    fontSize: '1.35rem',
    fontWeight: 800,
    color: '#111827',
    margin: '0 0 1.5rem',
  } as React.CSSProperties,

  formGrid: {
    display: 'grid',
    gap: '1rem',
  } as React.CSSProperties,

  label: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: '#374151',
    display: 'block',
    marginBottom: '0.3rem',
  } as React.CSSProperties,

  input: {
    width: '100%',
    padding: '0.6rem 0.85rem',
    border: '1.5px solid #e5e7eb',
    borderRadius: '0.5rem',
    fontSize: '0.9rem',
    color: '#111827',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 0.15s',
    fontFamily: 'inherit',
  } as React.CSSProperties,

  textarea: {
    width: '100%',
    padding: '0.6rem 0.85rem',
    border: '1.5px solid #e5e7eb',
    borderRadius: '0.5rem',
    fontSize: '0.9rem',
    color: '#111827',
    outline: 'none',
    boxSizing: 'border-box',
    resize: 'vertical' as const,
    minHeight: '90px',
    fontFamily: 'inherit',
    transition: 'border-color 0.15s',
  } as React.CSSProperties,

  checkRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '0.5rem',
  } as React.CSSProperties,

  modalFooter: {
    display: 'flex',
    gap: '0.75rem',
    marginTop: '1.5rem',
    justifyContent: 'flex-end',
  } as React.CSSProperties,

  cancelBtn: {
    padding: '0.6rem 1.4rem',
    background: '#f3f4f6',
    color: '#374151',
    border: 'none',
    borderRadius: '0.6rem',
    fontWeight: 600,
    fontSize: '0.9rem',
    cursor: 'pointer',
  } as React.CSSProperties,

  saveBtn: {
    padding: '0.6rem 1.6rem',
    background: 'linear-gradient(135deg, #4ccbc4, #2fa39a)',
    color: '#fff',
    border: 'none',
    borderRadius: '0.6rem',
    fontWeight: 700,
    fontSize: '0.9rem',
    cursor: 'pointer',
    boxShadow: '0 4px 12px rgba(76,203,196,0.3)',
    transition: 'opacity 0.15s',
  } as React.CSSProperties,
};

/* ─────────────────────────── Service Card ──────────────────────────── */
function ServiceCard({
  service,
  onEdit,
  onDelete,
}: {
  service: Service;
  onEdit: (s: Service) => void;
  onDelete: (id: string) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const getIcon = (title: string) => {
    const t = (title || '').toLowerCase();
    if (t.includes('heart') || t.includes('cardio')) return '❤️';
    if (t.includes('dental') || t.includes('tooth')) return '🦷';
    if (t.includes('eye') || t.includes('vision')) return '👁️';
    if (t.includes('mental') || t.includes('psych')) return '🧠';
    if (t.includes('child') || t.includes('paed')) return '👶';
    if (t.includes('lab') || t.includes('test')) return '🔬';
    if (t.includes('emergency')) return '🚑';
    if (t.includes('surgery')) return '🏥';
    return '🏥';
  };

  return (
    <div
      style={S.card(hovered)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div style={S.cardBanner(service.image)}>
        {!service.image && <span>{getIcon(service.title)}</span>}
      </div>
      <div style={S.cardBody}>
        <h3 style={S.cardTitle}>{service.title}</h3>
        {service.description && <p style={S.cardDesc}>{service.description}</p>}
        <span style={S.badge(service.isVisible !== false)}>
          {service.isVisible !== false ? '● Visible' : '○ Hidden'}
        </span>
        {service.ctaText && (
          <span style={{ fontSize: '0.8rem', color: '#9ca3af' }}>
            CTA: {service.ctaText}
          </span>
        )}
        <div style={S.actions}>
          <button style={S.editBtn} onClick={() => onEdit(service)}>✏️ Edit</button>
          <button style={S.deleteBtn} onClick={() => onDelete(service.id)}>🗑️ Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ──────────────────────────── Main Page ────────────────────────────── */
export default function ServicesManagementPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [form, setForm] = useState<Omit<Service, 'id'>>(EMPTY_FORM);
  const firstInputRef = useRef<HTMLInputElement>(null);

  /* Fetch services */
  const fetchServices = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/dashboard/services', { cache: 'no-store' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load services');
      setServices(data.services || []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      toast.error(`Failed to load services: ${msg}`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchServices(); }, [fetchServices]);

  /* Open modal for create */
  const openCreate = () => {
    setEditingService(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
    setTimeout(() => firstInputRef.current?.focus(), 100);
  };

  /* Open modal for edit */
  const openEdit = (service: Service) => {
    setEditingService(service);
    setForm({
      title: service.title,
      description: service.description || '',
      image: service.image || '',
      ctaText: service.ctaText || '',
      ctaLink: service.ctaLink || '',
      sortOrder: service.sortOrder ?? 0,
      isVisible: service.isVisible !== false,
    });
    setShowModal(true);
    setTimeout(() => firstInputRef.current?.focus(), 100);
  };

  const closeModal = () => { setShowModal(false); setEditingService(null); };

  /* Handle form field change */
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : (name === 'sortOrder' ? Number(value) : value),
    }));
  };

  /* Save (create or update) */
  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.warning('Title is required');
      return;
    }
    setSaving(true);
    try {
      let res: Response;
      if (editingService) {
        res = await fetch(`/api/dashboard/services?id=${editingService.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
      } else {
        res = await fetch('/api/dashboard/services', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
      }
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Save failed');
      toast.success(editingService ? '✅ Service updated!' : '✅ Service created!');
      closeModal();
      fetchServices();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      toast.error(`Failed to save: ${msg}`);
    } finally {
      setSaving(false);
    }
  };

  /* Delete */
  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;
    try {
      const res = await fetch(`/api/dashboard/services?id=${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Delete failed');
      toast.success('🗑️ Service deleted!');
      fetchServices();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Unknown error';
      toast.error(`Failed to delete: ${msg}`);
    }
  };

  /* Skeleton loader */
  const Skeleton = () => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
      {[1, 2, 3, 4].map((i) => (
        <div key={i} style={{
          height: '260px',
          borderRadius: '1rem',
          background: 'linear-gradient(90deg, #f0f0f0 25%, #e8e8e8 50%, #f0f0f0 75%)',
          backgroundSize: '800px 100%',
          animation: 'shimmer 1.4s infinite',
        }} />
      ))}
    </div>
  );

  return (
    <DashboardLayout>
      <style>{`
        @keyframes shimmer {
          0%   { background-position: -400px 0; }
          100% { background-position: 400px 0; }
        }
        input:focus, textarea:focus { border-color: #4ccbc4 !important; box-shadow: 0 0 0 3px rgba(76,203,196,0.12); }
      `}</style>
      <ToastContainer position="top-right" autoClose={3000} hideProgressBar={false} />

      <div style={S.container}>
        {/* ── Header ── */}
        <div style={S.header}>
          <div>
            <h1 style={S.title}>Services Management</h1>
            <p style={{ color: '#6b7280', margin: '0.25rem 0 0', fontSize: '0.9rem' }}>
              Add, edit, or remove services — changes appear live on the public site.
            </p>
          </div>
          <button
            style={S.addBtn}
            onClick={openCreate}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 6px 18px rgba(76,203,196,0.45)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 14px rgba(76,203,196,0.35)'; }}
          >
            <span style={{ fontSize: '1.1rem' }}>＋</span> Add Service
          </button>
        </div>

        {/* ── Content ── */}
        {loading && <Skeleton />}

        {!loading && services.length === 0 && (
          <div style={{
            textAlign: 'center',
            padding: '5rem 2rem',
            background: '#fff',
            border: '2px dashed #e5e7eb',
            borderRadius: '1.5rem',
          }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>🏥</div>
            <h2 style={{ color: '#374151', fontSize: '1.3rem', margin: '0 0 0.5rem' }}>No Services Yet</h2>
            <p style={{ color: '#9ca3af', margin: '0 0 1.5rem' }}>
              Click &quot;Add Service&quot; to create your first service.
            </p>
            <button style={S.addBtn} onClick={openCreate}>＋ Add Service</button>
          </div>
        )}

        {!loading && services.length > 0 && (
          <>
            <p style={{ color: '#6b7280', fontSize: '0.85rem', margin: '0 0 1.25rem' }}>
              {services.length} service{services.length !== 1 ? 's' : ''} found
            </p>
            <div style={S.grid}>
              {services.map((service) => (
                <ServiceCard
                  key={service.id}
                  service={service}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* ── Modal ── */}
      {showModal && (
        <div style={S.overlay} onClick={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
          <div style={S.modal}>
            <h2 style={S.modalTitle}>{editingService ? 'Edit Service' : 'Add New Service'}</h2>
            <div style={S.formGrid}>

              <div>
                <label style={S.label} htmlFor="svc-title">Title *</label>
                <input
                  id="svc-title"
                  ref={firstInputRef}
                  style={S.input}
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="e.g. Cardiology"
                />
              </div>

              <div>
                <label style={S.label} htmlFor="svc-desc">Description</label>
                <textarea
                  id="svc-desc"
                  style={S.textarea}
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Short description of this service..."
                />
              </div>

              <div>
                <label style={S.label} htmlFor="svc-image">Image URL</label>
                <input
                  id="svc-image"
                  style={S.input}
                  name="image"
                  value={form.image}
                  onChange={handleChange}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={S.label} htmlFor="svc-cta-text">CTA Text</label>
                  <input
                    id="svc-cta-text"
                    style={S.input}
                    name="ctaText"
                    value={form.ctaText}
                    onChange={handleChange}
                    placeholder="Learn More"
                  />
                </div>
                <div>
                  <label style={S.label} htmlFor="svc-cta-link">CTA Link</label>
                  <input
                    id="svc-cta-link"
                    style={S.input}
                    name="ctaLink"
                    value={form.ctaLink}
                    onChange={handleChange}
                    placeholder="/services/cardiology"
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={S.label} htmlFor="svc-sort">Sort Order</label>
                  <input
                    id="svc-sort"
                    style={S.input}
                    type="number"
                    name="sortOrder"
                    value={form.sortOrder}
                    onChange={handleChange}
                    min={0}
                  />
                </div>
                <div style={{ display: 'flex', alignItems: 'center', paddingTop: '1.5rem' }}>
                  <div style={S.checkRow}>
                    <input
                      id="svc-visible"
                      type="checkbox"
                      name="isVisible"
                      checked={form.isVisible !== false}
                      onChange={handleChange}
                      style={{ width: '16px', height: '16px', cursor: 'pointer', accentColor: '#4ccbc4' }}
                    />
                    <label style={{ ...S.label, margin: 0, cursor: 'pointer' }} htmlFor="svc-visible">
                      Visible on site
                    </label>
                  </div>
                </div>
              </div>
            </div>

            <div style={S.modalFooter}>
              <button style={S.cancelBtn} onClick={closeModal} disabled={saving}>Cancel</button>
              <button
                style={{ ...S.saveBtn, opacity: saving ? 0.7 : 1 }}
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? 'Saving…' : editingService ? 'Update Service' : 'Create Service'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
