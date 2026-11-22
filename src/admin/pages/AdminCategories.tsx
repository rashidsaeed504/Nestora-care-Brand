import React, { useEffect, useState } from 'react';
import { Plus, Eye, EyeOff, Edit2, ArrowUp, ArrowDown, Save, X, AlertCircle } from 'lucide-react';
import {
  getAdminCategories,
  createCategory,
  updateCategory,
  toggleCategoryActive,
  type CategoryFormData,
} from '@/admin/lib/adminApi';
import type { CategoryRow } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCats = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const data = await getAdminCategories();
      setCategories(data);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCats();
  }, []);

  const handleNameChange = (val: string) => {
    setName(val);
    if (!editingId) {
      const autoSlug = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(autoSlug);
    }
  };

  const startEdit = (cat: CategoryRow) => {
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setSortOrder(String(cat.sort_order));
    setIsActive(cat.is_active);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setSortOrder(String(categories.length + 1));
    setIsActive(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      setActionError('Category name and slug are required.');
      return;
    }

    setIsSubmitting(true);
    setActionError(null);

    const payload: CategoryFormData = {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      description: description.trim() || null,
      sort_order: parseInt(sortOrder, 10) || 0,
      is_active: isActive,
    };

    try {
      if (editingId) {
        await updateCategory(editingId, payload);
      } else {
        await createCategory(payload);
      }
      cancelEdit();
      await fetchCats();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to save category');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (cat: CategoryRow) => {
    try {
      await toggleCategoryActive(cat.id, !cat.is_active);
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, is_active: !c.is_active } : c))
      );
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to toggle status');
    }
  };

  const handleReorder = async (cat: CategoryRow, direction: 'up' | 'down') => {
    const currentOrder = cat.sort_order;
    const newOrder = direction === 'up' ? Math.max(0, currentOrder - 1) : currentOrder + 1;
    try {
      await updateCategory(cat.id, { sort_order: newOrder });
      await fetchCats();
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to reorder');
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-forest">
          Catalog Architecture
        </span>
        <h1 className="mt-1 font-heading text-3xl font-extrabold text-cocoa">
          Categories ({categories.length})
        </h1>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#F8D7DA] p-4 text-xs font-semibold text-[#721C24]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: List & Reorder */}
        <div className="space-y-4 rounded-4xl bg-sand p-6 md:p-8 lg:col-span-7">
          <h2 className="mb-4 font-heading text-xl font-bold text-cocoa">Active Categories</h2>

          {loading ? (
            <div className="animate-pulse space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-3xl bg-cream/60" />
              ))}
            </div>
          ) : categories.length > 0 ? (
            <div className="space-y-3">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className={`flex items-center justify-between gap-4 rounded-3xl p-4 transition-colors ${
                    cat.is_active ? 'bg-cream' : 'bg-cream/40 opacity-70'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-heading text-base font-bold text-cocoa">
                        {cat.name}
                      </span>
                      <span className="rounded-pill bg-sand px-2 py-0.5 text-[10px] font-bold text-cocoa/60">
                        Order #{cat.sort_order}
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs font-medium text-cocoa/60">
                      slug: <span className="font-mono text-forest">{cat.slug}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    {/* Reorder Buttons */}
                    <button
                      type="button"
                      onClick={() => handleReorder(cat, 'up')}
                      title="Move up"
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleReorder(cat, 'down')}
                      title="Move down"
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>

                    {/* Toggle Active */}
                    <button
                      type="button"
                      onClick={() => handleToggle(cat)}
                      title={cat.is_active ? 'Hide category' : 'Show category'}
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                    >
                      {cat.is_active ? (
                        <Eye className="h-3.5 w-3.5 text-forest" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5 text-cocoa/40" />
                      )}
                    </button>

                    {/* Edit */}
                    <button
                      type="button"
                      onClick={() => startEdit(cat)}
                      title="Edit details"
                      className="flex h-8 w-8 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-xs text-cocoa/60">No categories created yet.</div>
          )}
        </div>

        {/* Right: Add / Edit Form */}
        <div className="rounded-4xl bg-peach-light p-6 md:p-8 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-heading text-xl font-bold text-cocoa">
              {editingId ? 'Edit Category' : 'New Category'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="flex items-center gap-1 text-xs font-bold text-cocoa/60 hover:text-cocoa"
              >
                <X className="h-3.5 w-3.5" />
                <span>Cancel</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Category Name"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Diapers & Gentle Wipes"
              required
            />

            <Input
              label="Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="diapers-wipes"
              hint="URL identifier (lowercase, hyphens)"
              required
            />

            <div>
              <label className="mb-1.5 block font-heading text-sm font-semibold text-cocoa">
                Description
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of essentials in this category..."
                className="w-full resize-none rounded-2xl border-none bg-cream p-3.5 text-sm font-medium text-cocoa placeholder:text-cocoa/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
              />
            </div>

            <Input
              label="Sort Order"
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              placeholder="1"
            />

            <label className="flex cursor-pointer items-center gap-2.5 pt-1 text-sm font-bold text-cocoa">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded accent-forest"
              />
              <span>Active in Storefront</span>
            </label>

            <div className="pt-2">
              <Button variant="primary" size="lg" fullWidth type="submit" disabled={isSubmitting}>
                {editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                <span>
                  {isSubmitting ? 'Saving...' : editingId ? 'Update Category' : 'Create Category'}
                </span>
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
