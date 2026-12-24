import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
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
  Layers,
  Upload,
  Loader2,
  ImageOff,
  Smartphone,
  ExternalLink,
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
  uploadCategoryImage,
  deleteCategoryImageObject,
  type CategoryFormData,
} from '@/admin/lib/adminApi';
import type { CategoryRow } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { CategoryTile } from '@/components/ui/CategoryTile';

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

  // Form states (strictly Mobile Categories / Top-Level Departments: parent_id = null)
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [sortOrder, setSortOrder] = useState('1');
  const [isActive, setIsActive] = useState(true);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [originalImageUrl, setOriginalImageUrl] = useState<string | null>(null);
  const [pendingImageFile, setPendingImageFile] = useState<File | null>(null);
  const [pendingPreviewUrl, setPendingPreviewUrl] = useState<string | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);
  const [isDraggingImage, setIsDraggingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const subcategoriesCountByParent = useMemo(() => {
    const map: Record<string, number> = {};
    for (const c of categories) {
      if (c.parent_id) {
        map[c.parent_id] = (map[c.parent_id] || 0) + 1;
      }
    }
    return map;
  }, [categories]);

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

  // Revoke temporary object URL when changed or unmounted
  useEffect(() => {
    return () => {
      if (pendingPreviewUrl) {
        URL.revokeObjectURL(pendingPreviewUrl);
      }
    };
  }, [pendingPreviewUrl]);

  const clearPendingImage = () => {
    setPendingImageFile(null);
    if (pendingPreviewUrl) {
      URL.revokeObjectURL(pendingPreviewUrl);
      setPendingPreviewUrl(null);
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImageFileSelect = async (file: File | undefined | null) => {
    if (!file) return;
    setImageError(null);

    const allowed = new Set(['image/jpeg', 'image/png', 'image/webp']);
    if (!allowed.has(file.type)) {
      setImageError('Please choose a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setImageError('Image must be 5 MB or smaller.');
      return;
    }

    if (editingId) {
      // Editing an existing category: resize to <=800px WebP and upload immediately
      setIsUploadingImage(true);
      try {
        const publicUrl = await uploadCategoryImage(file, editingId);
        clearPendingImage();
        setImageUrl(publicUrl);
      } catch (err: unknown) {
        setImageError(err instanceof Error ? err.message : 'Failed to upload image.');
      } finally {
        setIsUploadingImage(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
      }
    } else {
      // New unsaved category: keep file in memory for upload right after row creation
      clearPendingImage();
      setPendingImageFile(file);
      setPendingPreviewUrl(URL.createObjectURL(file));
      setImageUrl(null);
    }
  };

  const handleRemoveImage = () => {
    clearPendingImage();
    setImageUrl(null);
    setImageError(null);
  };

  const startEdit = (cat: CategoryRow) => {
    clearPendingImage();
    setEditingId(cat.id);
    setName(cat.name);
    setSlug(cat.slug);
    setDescription(cat.description || '');
    setSortOrder(String(cat.sort_order));
    setIsActive(cat.is_active);
    setImageUrl(cat.image_url || null);
    setOriginalImageUrl(cat.image_url || null);
    setImageError(null);
    setActionError(null);
    setActionSuccess(null);
  };

  const cancelEdit = () => {
    clearPendingImage();
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setSortOrder(String(topLevelCategories.length + 1));
    setIsActive(true);
    setImageUrl(null);
    setOriginalImageUrl(null);
    setImageError(null);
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
    setImageError(null);

    const payload: CategoryFormData = {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      description: description.trim() || null,
      sort_order: parseInt(sortOrder, 10) || topLevelCategories.length + 1,
      is_active: isActive,
      parent_id: null,
      image_url: imageUrl,
    };

    try {
      if (editingId) {
        const previousUrl = originalImageUrl;
        await updateCategory(editingId, payload);
        // Best-effort cleanup of replaced or removed storage object ONLY after save succeeds
        if (previousUrl && previousUrl !== payload.image_url) {
          deleteCategoryImageObject(previousUrl).catch(() => {});
        }
        setActionSuccess(`Category "${payload.name}" updated successfully.`);
      } else {
        const created = await createCategory(payload);
        if (pendingImageFile) {
          setIsUploadingImage(true);
          try {
            const uploadedUrl = await uploadCategoryImage(pendingImageFile, created.id);
            await updateCategory(created.id, { image_url: uploadedUrl });
          } catch (uploadErr: unknown) {
            setImageError(
              uploadErr instanceof Error
                ? `Category saved, but image upload failed: ${uploadErr.message}`
                : 'Category saved, but image upload failed.'
            );
          } finally {
            setIsUploadingImage(false);
          }
        }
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
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-pill bg-peach-light px-3 py-1 text-[11px] font-bold text-cocoa">
            <Smartphone className="h-3.5 w-3.5 text-forest" />
            <span>Mobile Homepage Section</span>
          </div>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-cocoa">
            Mobile Categories ({topLevelCategories.length})
          </h1>
          <p className="mt-1 max-w-2xl text-xs font-medium text-cocoa/75">
            Controls the <strong>“Shop by Category”</strong> domed tiles shown on Mobile view (e.g.
            Baby Care, Mother Care). PC “Shop by Everyday Needs” is managed separately.
          </p>
        </div>

        <Link
          to="/admin/everyday-needs"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-pill bg-sand px-4 py-2 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light"
        >
          <span>Manage PC Everyday Needs</span>
          <ExternalLink className="h-3.5 w-3.5 text-forest" />
        </Link>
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
        {/* Left: Mobile Main Categories List */}
        <div className="space-y-4 rounded-4xl bg-sand p-6 md:p-8 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-cocoa">Mobile Category Cards</h2>
              <p className="text-xs text-cocoa/65">
                Shown in Mobile “Shop by Category” and used as parent departments
              </p>
            </div>
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={cancelEdit}
              leadingIcon={<Plus className="h-3.5 w-3.5" />}
            >
              New Category
            </Button>
          </div>

          {loading ? (
            <div className="animate-pulse space-y-3">
              {[0, 1, 2].map((i) => (
                <div key={i} className="h-16 rounded-3xl bg-cream/60" />
              ))}
            </div>
          ) : topLevelCategories.length > 0 ? (
            <div className="space-y-3">
              {topLevelCategories.map((parent) => {
                const subCount = subcategoriesCountByParent[parent.id] || 0;

                return (
                  <div
                    key={parent.id}
                    className={`flex flex-col gap-3 rounded-3xl p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                      parent.is_active ? 'bg-cream' : 'bg-cream/50 opacity-70'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      {/* Thumbnail */}
                      <div className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-t-full rounded-b-xl bg-sage-light/70 p-1.5">
                        {parent.image_url ? (
                          <img
                            src={parent.image_url}
                            alt=""
                            className="h-full w-full object-contain mix-blend-multiply"
                          />
                        ) : (
                          <Layers className="h-4 w-4 text-forest/70" />
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-heading text-base font-bold text-cocoa">
                            {parent.name}
                          </span>
                          <span className="rounded-pill bg-sand px-2 py-0.5 text-[10px] font-bold text-cocoa/70">
                            #{parent.sort_order}
                          </span>
                          {!parent.is_active && (
                            <span className="rounded-pill bg-peach-light px-2 py-0.5 text-[10px] font-bold text-cocoa/60">
                              Hidden
                            </span>
                          )}
                          {subCount > 0 && (
                            <Link
                              to="/admin/everyday-needs"
                              className="rounded-pill bg-sage-light px-2 py-0.5 text-[10px] font-bold text-forest hover:bg-sage/40"
                            >
                              {subCount} PC {subCount === 1 ? 'need' : 'needs'}
                            </Link>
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
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 self-end sm:self-center">
                      {/* Reorder Buttons */}
                      <button
                        type="button"
                        onClick={() => handleReorder(parent, 'up')}
                        title="Move up"
                        className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorder(parent, 'down')}
                        title="Move down"
                        className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>

                      {/* Toggle Active */}
                      <button
                        type="button"
                        onClick={() => handleToggle(parent)}
                        title={parent.is_active ? 'Hide category' : 'Show category'}
                        className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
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
                        title="Edit category"
                        className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>

                      {/* Delete */}
                      <button
                        type="button"
                        onClick={() => handleOpenDelete(parent)}
                        title="Delete category"
                        className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-[#F8D7DA] hover:text-[#721C24]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-3xl bg-cream/50 p-8 text-center text-xs text-cocoa/60">
              No mobile categories created yet. Add one using the form on the right (e.g. Baby Care,
              Mother Care).
            </div>
          )}
        </div>

        {/* Right: Add / Edit Mobile Category Form */}
        <div className="rounded-4xl bg-peach-light p-6 md:p-8 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-cocoa">
                {editingId ? 'Edit Mobile Category' : 'Add Mobile Category'}
              </h2>
              <p className="text-xs text-cocoa/70">
                Appears in Mobile Homepage “Shop by Category”
              </p>
            </div>
            {editingId && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={cancelEdit}
                leadingIcon={<X className="h-3.5 w-3.5" />}
              >
                Cancel
              </Button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Category Name"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Baby Care"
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

            {/* Addendum 5 Section 6: Category / Subcategory Tile Image + Live Preview */}
            <div className="space-y-3 rounded-3xl bg-cream p-4">
              <div className="flex items-center justify-between gap-2">
                <label className="font-heading text-sm font-semibold text-cocoa">
                  Image (Optional)
                </label>
                {(imageUrl || pendingPreviewUrl) && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveImage}
                    disabled={isUploadingImage}
                    className="!min-h-10 !px-3 text-[#B33A3A] hover:bg-[#F8D7DA]/60"
                    leadingIcon={<ImageOff className="h-3.5 w-3.5" />}
                  >
                    Remove image
                  </Button>
                )}
              </div>

              {imageError && (
                <div className="flex items-start gap-2 rounded-2xl bg-[#F8D7DA] p-3 text-xs font-semibold text-[#721C24]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{imageError}</span>
                </div>
              )}

              {/* Live Tile Preview rendered with the real CategoryTile component */}
              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <div className="w-36 shrink-0">
                  <CategoryTile
                    name={name.trim() || 'Category name'}
                    imageUrl={pendingPreviewUrl || imageUrl}
                    colorIndex={Math.max(0, (parseInt(sortOrder, 10) || 1) - 1)}
                  />
                </div>

                {/* Dropzone & File Picker */}
                <div className="w-full flex-1 space-y-2.5">
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(true);
                    }}
                    onDragLeave={() => setIsDraggingImage(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(false);
                      handleImageFileSelect(e.dataTransfer.files?.[0]);
                    }}
                    className={`flex min-h-[120px] cursor-pointer flex-col items-center justify-center rounded-2xl px-4 py-5 text-center transition-colors ${
                      isDraggingImage ? 'bg-sage-light' : 'bg-sand/70 hover:bg-sand'
                    }`}
                  >
                    {isUploadingImage ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-6 w-6 animate-spin text-forest" />
                        <span className="text-xs font-bold text-forest">Uploading...</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="mb-1.5 h-5 w-5 text-forest" />
                        <span className="text-xs font-bold text-cocoa">
                          {imageUrl || pendingPreviewUrl
                            ? 'Replace tile image'
                            : 'Choose or drop an image'}
                        </span>
                        <span className="mt-0.5 text-[11px] text-cocoa/65">
                          JPG, PNG, or WebP · Max 5 MB · Auto WebP (800px)
                        </span>
                      </>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isUploadingImage || isSubmitting}
                      onChange={(e) => handleImageFileSelect(e.target.files?.[0])}
                      className="sr-only"
                    />
                  </label>

                  <p className="text-[11px] leading-relaxed text-cocoa/70">
                    Best: one product on a plain white or light background, cropped close, JPG or
                    PNG.
                  </p>
                </div>
              </div>
            </div>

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
              <Button
                variant="primary"
                size="lg"
                fullWidth
                type="submit"
                disabled={isSubmitting || isUploadingImage}
                loading={isSubmitting}
                leadingIcon={editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              >
                {isSubmitting
                  ? 'Saving...'
                  : editingId
                    ? 'Update Mobile Category'
                    : 'Add Mobile Category'}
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
