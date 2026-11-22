import React, { useEffect, useState, useMemo } from 'react';
import {
  Plus,
  Eye,
  EyeOff,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Save,
  X,
  AlertCircle,
  CornerDownRight,
  FolderPlus,
  Layers,
} from 'lucide-react';
import {
  getAdminCategories,
  createCategory,
  updateCategory,
  toggleCategoryActive,
  deleteCategory,
  reorderCategorySiblings,
  getCategoryProductCount,
  mapCategoryError,
  type CategoryFormData,
} from '@/admin/lib/adminApi';
import type { CategoryRow } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

interface DeleteModalState {
  category: CategoryRow;
  productCount: number;
  hasChildren: boolean;
}

export const AdminCategories: React.FC = () => {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [parentId, setParentId] = useState<string>(''); // '' means top-level (null in DB)
  const [sortOrder, setSortOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Delete modal state
  const [deleteModal, setDeleteModal] = useState<DeleteModalState | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchCats = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const data = await getAdminCategories();
      setCategories(data);
    } catch (err: unknown) {
      setActionError(mapCategoryError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCats();
  }, []);

  // Top-level categories: categories where parent_id is null
  const topLevelCategories = useMemo(() => {
    return categories
      .filter((c) => !c.parent_id)
      .sort((a, b) => a.sort_order - b.sort_order);
  }, [categories]);

  // Subcategories grouped by parent_id
  const subcategoriesByParent = useMemo(() => {
    const map: Record<string, CategoryRow[]> = {};
    for (const c of categories) {
      if (c.parent_id) {
        if (!map[c.parent_id]) {
          map[c.parent_id] = [];
        }
        map[c.parent_id].push(c);
      }
    }
    // Sort each group by sort_order
    for (const pid of Object.keys(map)) {
      map[pid].sort((a, b) => a.sort_order - b.sort_order);
    }
    return map;
  }, [categories]);

  // Check if current category being edited has subcategories
  const editingCategoryHasChildren = useMemo(() => {
    if (!editingId) return false;
    return categories.some((c) => c.parent_id === editingId);
  }, [editingId, categories]);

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
    setParentId(cat.parent_id || '');
    setSortOrder(String(cat.sort_order));
    setIsActive(cat.is_active);
    setActionError(null);
    setActionSuccess(null);
  };

  const startAddSubcategory = (parent: CategoryRow) => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setParentId(parent.id);
    const existingChildren = subcategoriesByParent[parent.id] || [];
    setSortOrder(String(existingChildren.length + 1));
    setIsActive(true);
    setActionError(null);
    setActionSuccess(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setParentId('');
    setSortOrder(String(topLevelCategories.length + 1));
    setIsActive(true);
    setActionError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      setActionError('Category name and slug are required.');
      return;
    }

    setIsSubmitting(true);
    setActionError(null);
    setActionSuccess(null);

    const targetParentId = parentId.trim() ? parentId.trim() : null;

    const payload: CategoryFormData = {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      description: description.trim() || null,
      sort_order: parseInt(sortOrder, 10) || 0,
      is_active: isActive,
      parent_id: targetParentId,
    };

    try {
      if (editingId) {
        await updateCategory(editingId, payload);
        setActionSuccess(`Category "${payload.name}" updated successfully.`);
      } else {
        await createCategory(payload);
        setActionSuccess(`Category "${payload.name}" created successfully.`);
      }
      cancelEdit();
      await fetchCats();
    } catch (err: unknown) {
      setActionError(mapCategoryError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (cat: CategoryRow) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await toggleCategoryActive(cat.id, !cat.is_active);
      setCategories((prev) =>
        prev.map((c) => (c.id === cat.id ? { ...c, is_active: !c.is_active } : c))
      );
      setActionSuccess(`"${cat.name}" is now ${!cat.is_active ? 'active' : 'hidden'}.`);
    } catch (err: unknown) {
      setActionError(mapCategoryError(err));
    }
  };

  const handleReorder = async (cat: CategoryRow, direction: 'up' | 'down') => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await reorderCategorySiblings(cat.id, direction);
      await fetchCats();
    } catch (err: unknown) {
      setActionError(mapCategoryError(err));
    }
  };

  const handleOpenDelete = async (cat: CategoryRow) => {
    setActionError(null);
    setActionSuccess(null);
    const hasChildren = categories.some((c) => c.parent_id === cat.id);
    if (hasChildren) {
      setActionError(`Cannot delete "${cat.name}". Move or delete its subcategories first.`);
      return;
    }

    try {
      const productCount = await getCategoryProductCount(cat.id);
      setDeleteModal({
        category: cat,
        productCount,
        hasChildren: false,
      });
    } catch (err: unknown) {
      setActionError(mapCategoryError(err));
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteModal) return;
    setIsDeleting(true);
    setActionError(null);
    setActionSuccess(null);
    try {
      await deleteCategory(deleteModal.category.id);
      if (editingId === deleteModal.category.id) {
        cancelEdit();
      }
      setActionSuccess(`Category "${deleteModal.category.name}" was deleted.`);
      setDeleteModal(null);
      await fetchCats();
    } catch (err: unknown) {
      setActionError(mapCategoryError(err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs font-bold uppercase tracking-wider text-forest">
          Catalog Architecture
        </span>
        <h1 className="mt-1 font-heading text-3xl font-extrabold text-cocoa">
          Categories & Subcategories ({categories.length})
        </h1>
        <p className="mt-1 max-w-2xl text-xs font-medium text-cocoa/70">
          Organize essentials into top-level departments and specialized subcategories. Hiding a
          parent automatically hides all its subcategories from the public storefront.
        </p>
      </div>

      {actionError && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#F8D7DA] p-4 text-xs font-semibold text-[#721C24]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{actionError}</span>
        </div>
      )}

      {actionSuccess && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-sage-light p-4 text-xs font-semibold text-forest">
          <Layers className="h-4 w-4 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Category Hierarchy List */}
        <div className="space-y-4 rounded-4xl bg-sand p-6 md:p-8 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-cocoa">Category Hierarchy</h2>
              <p className="text-xs text-cocoa/60">
                Top-level departments with subcategories indented below
              </p>
            </div>
            <button
              type="button"
              onClick={cancelEdit}
              className="flex items-center gap-1.5 rounded-pill bg-cream px-3 py-1.5 text-xs font-bold text-forest transition-colors hover:bg-peach-light"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>New Top Category</span>
            </button>
          </div>

          {loading ? (
            <div className="animate-pulse space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-3xl bg-cream/60" />
              ))}
            </div>
          ) : topLevelCategories.length > 0 ? (
            <div className="space-y-4">
              {topLevelCategories.map((parent) => {
                const children = subcategoriesByParent[parent.id] || [];

                return (
                  <div key={parent.id} className="space-y-2">
                    {/* Parent Category Card: Solid cream block, no borders */}
                    <div
                      className={`flex flex-col gap-3 rounded-3xl p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                        parent.is_active ? 'bg-cream' : 'bg-cream/50 opacity-70'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading text-base font-bold text-cocoa">
                            {parent.name}
                          </span>
                          <span className="rounded-pill bg-sand px-2 py-0.5 text-[10px] font-bold text-cocoa/70">
                            Parent #{parent.sort_order}
                          </span>
                          {!parent.is_active && (
                            <span className="rounded-pill bg-peach-light px-2 py-0.5 text-[10px] font-bold text-cocoa/60">
                              Hidden
                            </span>
                          )}
                          {children.length > 0 && (
                            <span className="rounded-pill bg-sage-light px-2 py-0.5 text-[10px] font-bold text-forest">
                              {children.length} {children.length === 1 ? 'sub' : 'subs'}
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-cocoa/60">
                          slug: <span className="font-mono text-forest">{parent.slug}</span>
                          {parent.description && (
                            <span className="ml-2 hidden text-cocoa/45 sm:inline">
                              · {parent.description}
                            </span>
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-center">
                        {/* + Subcategory button */}
                        <button
                          type="button"
                          onClick={() => startAddSubcategory(parent)}
                          title={`Add subcategory under ${parent.name}`}
                          className="flex items-center gap-1 rounded-pill bg-peach-light px-2.5 py-1 text-xs font-bold text-cocoa hover:bg-peach"
                        >
                          <FolderPlus className="h-3.5 w-3.5 text-forest" />
                          <span>+ Sub</span>
                        </button>

                        {/* Reorder Buttons (among sibling top-level categories) */}
                        <button
                          type="button"
                          onClick={() => handleReorder(parent, 'up')}
                          title="Move up among top-level"
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                        >
                          <ArrowUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReorder(parent, 'down')}
                          title="Move down among top-level"
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                        >
                          <ArrowDown className="h-3.5 w-3.5" />
                        </button>

                        {/* Toggle Active */}
                        <button
                          type="button"
                          onClick={() => handleToggle(parent)}
                          title={parent.is_active ? 'Hide parent and subcategories' : 'Show parent'}
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                        >
                          {parent.is_active ? (
                            <Eye className="h-3.5 w-3.5 text-forest" />
                          ) : (
                            <EyeOff className="h-3.5 w-3.5 text-cocoa/40" />
                          )}
                        </button>

                        {/* Edit */}
                        <button
                          type="button"
                          onClick={() => startEdit(parent)}
                          title="Edit details"
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                        >
                          <Edit2 className="h-3.5 w-3.5" />
                        </button>

                        {/* Delete */}
                        <button
                          type="button"
                          onClick={() => handleOpenDelete(parent)}
                          title="Delete category"
                          className="flex h-8 w-8 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-[#F8D7DA] hover:text-[#721C24]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Subcategories: Indented solid color blocks, NO lines, NO borders */}
                    {children.length > 0 && (
                      <div className="ml-5 space-y-2 border-none pl-3 sm:ml-8 sm:pl-4">
                        {children.map((child) => (
                          <div
                            key={child.id}
                            className={`flex flex-col gap-2.5 rounded-2xl p-3 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                              child.is_active ? 'bg-peach-light/50' : 'bg-sand/40 opacity-70'
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              <CornerDownRight className="h-3.5 w-3.5 shrink-0 text-forest/70" />
                              <div>
                                <div className="flex items-center gap-1.5">
                                  <span className="font-heading text-sm font-bold text-cocoa">
                                    {child.name}
                                  </span>
                                  <span className="rounded-pill bg-cream px-1.5 py-0.5 text-[9px] font-bold text-cocoa/60">
                                    #{child.sort_order}
                                  </span>
                                  {!child.is_active && (
                                    <span className="rounded-pill bg-sand px-1.5 py-0.5 text-[9px] font-bold text-cocoa/60">
                                      Hidden
                                    </span>
                                  )}
                                </div>
                                <p className="text-[11px] font-medium text-cocoa/50">
                                  slug: <span className="font-mono text-forest">{child.slug}</span>
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-1 self-end sm:self-center">
                              {/* Reorder Up/Down among siblings */}
                              <button
                                type="button"
                                onClick={() => handleReorder(child, 'up')}
                                title="Move up among siblings"
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-cream text-cocoa hover:bg-peach"
                              >
                                <ArrowUp className="h-3 w-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleReorder(child, 'down')}
                                title="Move down among siblings"
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-cream text-cocoa hover:bg-peach"
                              >
                                <ArrowDown className="h-3 w-3" />
                              </button>

                              {/* Toggle Active */}
                              <button
                                type="button"
                                onClick={() => handleToggle(child)}
                                title={child.is_active ? 'Hide subcategory' : 'Show subcategory'}
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-cream text-cocoa hover:bg-peach"
                              >
                                {child.is_active ? (
                                  <Eye className="h-3 w-3 text-forest" />
                                ) : (
                                  <EyeOff className="h-3 w-3 text-cocoa/40" />
                                )}
                              </button>

                              {/* Edit */}
                              <button
                                type="button"
                                onClick={() => startEdit(child)}
                                title="Edit subcategory"
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-cream text-cocoa hover:bg-peach"
                              >
                                <Edit2 className="h-3 w-3" />
                              </button>

                              {/* Delete */}
                              <button
                                type="button"
                                onClick={() => handleOpenDelete(child)}
                                title="Delete subcategory"
                                className="flex h-7 w-7 items-center justify-center rounded-lg bg-cream text-cocoa hover:bg-[#F8D7DA] hover:text-[#721C24]"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl bg-cream/50 p-8 text-center text-xs text-cocoa/60">
              No categories created yet. Create a top-level category on the right.
            </div>
          )}
        </div>

        {/* Right: Add / Edit Form */}
        <div className="rounded-4xl bg-peach-light p-6 md:p-8 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-cocoa">
                {editingId
                  ? 'Edit Category'
                  : parentId
                    ? 'New Subcategory'
                    : 'New Top-Level Category'}
              </h2>
              {parentId && !editingId && (
                <p className="text-xs text-forest font-semibold">
                  Under:{' '}
                  {topLevelCategories.find((c) => c.id === parentId)?.name || 'Parent Category'}
                </p>
              )}
            </div>
            {(editingId || parentId) && (
              <button
                type="button"
                onClick={cancelEdit}
                className="flex items-center gap-1 text-xs font-bold text-cocoa/60 hover:text-cocoa"
              >
                <X className="h-3.5 w-3.5" />
                <span>Reset</span>
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Parent Category Select */}
            <div>
              <label className="mb-1.5 block font-heading text-sm font-semibold text-cocoa">
                Parent Category
              </label>
              <select
                value={parentId}
                onChange={(e) => {
                  const newPid = e.target.value;
                  setParentId(newPid);
                  if (!editingId) {
                    const count = newPid
                      ? (subcategoriesByParent[newPid] || []).length + 1
                      : topLevelCategories.length + 1;
                    setSortOrder(String(count));
                  }
                }}
                disabled={editingCategoryHasChildren}
                className="w-full rounded-2xl border-none bg-cream px-4 py-3.5 text-sm font-medium text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest disabled:opacity-60 disabled:cursor-not-allowed"
              >
                <option value="">None (Top-Level Category)</option>
                {topLevelCategories
                  .filter((c) => c.id !== editingId)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
              {editingCategoryHasChildren ? (
                <p className="mt-1 text-xs font-medium text-cocoa/70">
                  This category has subcategories, so it can't become one.
                </p>
              ) : (
                <p className="mt-1 text-[11px] text-cocoa/60">
                  Select "None" for departments (e.g. Baby care), or choose a parent to create a
                  subcategory.
                </p>
              )}
            </div>

            <Input
              label="Category Name"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Diapers and wipes"
              required
            />

            <Input
              label="Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="diapers-and-wipes"
              hint="URL identifier: /category/:slug (lowercase, unique)"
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
              label="Sort Order (among siblings)"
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
                  {isSubmitting
                    ? 'Saving...'
                    : editingId
                      ? 'Update Category'
                      : parentId
                        ? 'Create Subcategory'
                        : 'Create Top-Level Category'}
                </span>
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Delete Confirmation Modal: Soft Cloud style (no borders, no gradients, floating shadow) */}
      {deleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-cocoa/40"
        >
          <div className="w-full max-w-md rounded-4xl bg-cream p-6 shadow-floating text-cocoa md:p-8">
            <h3 className="font-heading text-xl font-bold text-cocoa">
              Delete "{deleteModal.category.name}"?
            </h3>

            {deleteModal.productCount > 0 ? (
              <div className="my-3 space-y-2 rounded-2xl bg-peach-light p-4 text-xs font-medium text-cocoa">
                <p className="font-bold text-cocoa">
                  ⚠️ This category currently has {deleteModal.productCount}{' '}
                  {deleteModal.productCount === 1 ? 'product' : 'products'}.
                </p>
                <p className="leading-relaxed text-cocoa/80">
                  Deleting it will leave those products <strong>uncategorised</strong> in the store.
                  They will remain in inventory but will no longer belong to this category.
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-cocoa/80">
                Are you sure you want to permanently delete this category? This action cannot be
                undone.
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setDeleteModal(null)}
                disabled={isDeleting}
              >
                <span>Cancel</span>
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
