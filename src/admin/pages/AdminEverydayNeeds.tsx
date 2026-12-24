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
  Monitor,
  Upload,
  Loader2,
  ImageOff,
  Sparkles,
  ExternalLink,
} from 'lucide-react';
import {
  getAdminCategories,
  createCategory,
  updateCategory,
  toggleCategoryActive,
  deleteCategory,
  reorderEverydayNeeds,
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
  item: CategoryRow;
  productCount: number;
}

export const AdminEverydayNeeds: React.FC = () => {
  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [parentId, setParentId] = useState<string>('');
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

  // Parent departments (Mobile Categories: parent_id === null)
  const parentDepartments = useMemo(
    () =>
      categories
        .filter((c) => !c.parent_id)
        .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)),
    [categories]
  );

  const parentById = useMemo(
    () => new Map(parentDepartments.map((p) => [p.id, p])),
    [parentDepartments]
  );

  // PC Everyday Needs (parent_id !== null), sorted globally by sort_order
  const everydayNeeds = useMemo(
    () =>
      categories
        .filter((c) => Boolean(c.parent_id))
        .sort((a, b) => a.sort_order - b.sort_order || a.created_at.localeCompare(b.created_at)),
    [categories]
  );

  const defaultParentId = useMemo(() => {
    const firstActive = parentDepartments.find((p) => p.is_active);
    return firstActive?.id || parentDepartments[0]?.id || '';
  }, [parentDepartments]);

  const fetchAll = async () => {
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
    void fetchAll();
  }, []);

  // Auto-populate default parent & next sort order when data loads in "create" mode
  useEffect(() => {
    if (!editingId) {
      if (!parentId && defaultParentId) {
        setParentId(defaultParentId);
      }
      if (!name) {
        setSortOrder(String(everydayNeeds.length + 1));
      }
    }
  }, [defaultParentId, everydayNeeds.length, editingId, parentId, name]);

  // Revoke temporary object URL on cleanup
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

  const startEdit = (item: CategoryRow) => {
    clearPendingImage();
    setEditingId(item.id);
    setName(item.name);
    setSlug(item.slug);
    setDescription(item.description || '');
    setParentId(item.parent_id || defaultParentId);
    setSortOrder(String(item.sort_order));
    setIsActive(item.is_active);
    setImageUrl(item.image_url || null);
    setOriginalImageUrl(item.image_url || null);
    setImageError(null);
    setActionError(null);
    setActionSuccess(null);
  };

  const resetForm = () => {
    clearPendingImage();
    setEditingId(null);
    setName('');
    setSlug('');
    setDescription('');
    setParentId(defaultParentId);
    setSortOrder(String(everydayNeeds.length + 1));
    setIsActive(true);
    setImageUrl(null);
    setOriginalImageUrl(null);
    setImageError(null);
    setActionError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      setActionError('Everyday Need name and slug are required.');
      return;
    }
    if (!parentId) {
      setActionError(
        'Please create at least one Mobile Category (parent department) first, then select it here.'
      );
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
      sort_order: parseInt(sortOrder, 10) || everydayNeeds.length + 1,
      is_active: isActive,
      parent_id: parentId,
      image_url: imageUrl,
    };

    try {
      if (editingId) {
        const previousUrl = originalImageUrl;
        await updateCategory(editingId, payload);
        if (previousUrl && previousUrl !== payload.image_url) {
          deleteCategoryImageObject(previousUrl).catch(() => {});
        }
        setActionSuccess(`"${payload.name}" updated in PC Everyday Needs.`);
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
                ? `Item saved, but image upload failed: ${uploadErr.message}`
                : 'Item saved, but image upload failed.'
            );
          } finally {
            setIsUploadingImage(false);
          }
        }
        setActionSuccess(`"${payload.name}" added to PC Everyday Needs.`);
      }
      resetForm();
      await fetchAll();
    } catch (err: unknown) {
      setActionError(mapCategoryError(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async (item: CategoryRow) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await toggleCategoryActive(item.id, !item.is_active);
      setCategories((prev) =>
        prev.map((c) => (c.id === item.id ? { ...c, is_active: !c.is_active } : c))
      );
      setActionSuccess(`"${item.name}" is now ${!item.is_active ? 'visible' : 'hidden'} on PC.`);
    } catch (err: unknown) {
      setActionError(mapCategoryError(err));
    }
  };

  const handleReorder = async (item: CategoryRow, direction: 'up' | 'down') => {
    setActionError(null);
    setActionSuccess(null);
    try {
      await reorderEverydayNeeds(item.id, direction);
      await fetchAll();
    } catch (err: unknown) {
      setActionError(mapCategoryError(err));
    }
  };

  const handleOpenDelete = async (item: CategoryRow) => {
    setActionError(null);
    setActionSuccess(null);
    try {
      const productCount = await getCategoryProductCount(item.id);
      setDeleteModal({ item, productCount });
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
      await deleteCategory(deleteModal.item.id);
      if (editingId === deleteModal.item.id) {
        resetForm();
      }
      setActionSuccess(`"${deleteModal.item.name}" deleted from PC Everyday Needs.`);
      setDeleteModal(null);
      await fetchAll();
    } catch (err: unknown) {
      setActionError(mapCategoryError(err));
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-pill bg-sage-light px-3 py-1 text-[11px] font-bold text-forest">
            <Monitor className="h-3.5 w-3.5" />
            <span>Desktop Homepage Section</span>
          </div>
          <h1 className="mt-2 font-heading text-3xl font-extrabold text-cocoa">
            PC Everyday Needs ({everydayNeeds.length})
          </h1>
          <p className="mt-1 max-w-2xl text-xs font-medium text-cocoa/75">
            Controls the <strong>“Shop by Everyday Needs”</strong> row shown on PC view directly
            below the hero. Add, upload tile images, reorder left-to-right, hide, or delete items
            here.
          </p>
        </div>

        <Link
          to="/admin/categories"
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-pill bg-sand px-4 py-2 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light"
        >
          <span>Manage Mobile Categories</span>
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
          <Sparkles className="h-4 w-4 shrink-0" />
          <span>{actionSuccess}</span>
        </div>
      )}

      {!loading && parentDepartments.length === 0 && (
        <div className="rounded-3xl bg-peach-light p-5 text-xs font-medium text-cocoa">
          <p className="font-bold text-cocoa">No Mobile Categories (departments) found yet.</p>
          <p className="mt-1 text-cocoa/80">
            Create at least one main department (e.g. <strong>Baby Care</strong> or{' '}
            <strong>Mother Care</strong>) in{' '}
            <Link to="/admin/categories" className="font-bold text-forest underline">
              Mobile Categories
            </Link>{' '}
            before adding Everyday Needs tiles.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Everyday Needs List */}
        <div className="space-y-4 rounded-4xl bg-sand p-6 md:p-8 lg:col-span-7">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-xl font-bold text-cocoa">Everyday Needs Tiles</h2>
              <p className="text-xs text-cocoa/65">
                Shown left-to-right in a 6-column row on PC homepage
              </p>
            </div>
            <Button
              type="button"
              variant="soft"
              size="sm"
              onClick={resetForm}
              leadingIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Add New Tile
            </Button>
          </div>

          {loading ? (
            <div className="animate-pulse space-y-3">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-3xl bg-cream/60" />
              ))}
            </div>
          ) : everydayNeeds.length > 0 ? (
            <div className="space-y-3">
              {everydayNeeds.map((item, idx) => {
                const parent = item.parent_id ? parentById.get(item.parent_id) : undefined;
                const parentHidden = parent && !parent.is_active;

                return (
                  <div
                    key={item.id}
                    className={`flex flex-col gap-3 rounded-3xl p-4 transition-colors sm:flex-row sm:items-center sm:justify-between ${
                      item.is_active && !parentHidden ? 'bg-cream' : 'bg-cream/55 opacity-75'
                    }`}
                  >
                    <div className="flex items-center gap-3.5">
                      {/* Tile Thumbnail */}
                      <div className="flex h-14 w-12 shrink-0 items-center justify-center overflow-hidden rounded-t-full rounded-b-xl bg-peach-light/80 p-1.5">
                        {item.image_url ? (
                          <img
                            src={item.image_url}
                            alt=""
                            className="h-full w-full object-contain mix-blend-multiply"
                          />
                        ) : (
                          <Sparkles className="h-4 w-4 text-forest/60" />
                        )}
                      </div>

                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-heading text-base font-bold text-cocoa">
                            {item.name}
                          </span>
                          <span className="rounded-pill bg-sand px-2 py-0.5 text-[10px] font-bold text-cocoa/70">
                            #{idx + 1}
                          </span>
                          {parent && (
                            <span className="rounded-pill bg-sage-light px-2 py-0.5 text-[10px] font-bold text-forest">
                              {parent.name}
                            </span>
                          )}
                          {!item.is_active && (
                            <span className="rounded-pill bg-peach-light px-2 py-0.5 text-[10px] font-bold text-cocoa/65">
                              Hidden
                            </span>
                          )}
                          {parentHidden && (
                            <span className="rounded-pill bg-[#F8D7DA] px-2 py-0.5 text-[10px] font-bold text-[#721C24]">
                              Parent hidden
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-medium text-cocoa/60">
                          slug: <span className="font-mono text-forest">{item.slug}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => handleReorder(item, 'up')}
                        disabled={idx === 0}
                        title="Move left / up"
                        className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light disabled:opacity-40"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReorder(item, 'down')}
                        disabled={idx === everydayNeeds.length - 1}
                        title="Move right / down"
                        className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light disabled:opacity-40"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggle(item)}
                        title={item.is_active ? 'Hide on PC homepage' : 'Show on PC homepage'}
                        className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                      >
                        {item.is_active ? (
                          <Eye className="h-3.5 w-3.5 text-forest" />
                        ) : (
                          <EyeOff className="h-3.5 w-3.5 text-cocoa/40" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        title="Edit Everyday Need"
                        className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-xl bg-sand text-cocoa hover:bg-peach-light"
                      >
                        <Edit2 className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleOpenDelete(item)}
                        title="Delete Everyday Need"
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
            <div className="rounded-3xl bg-cream/60 p-8 text-center text-xs text-cocoa/65">
              No Everyday Needs added yet. Use the form on the right to add tiles like{' '}
              <strong>Diapers &amp; Wipes</strong>, <strong>Baby Feeding</strong>, or{' '}
              <strong>Maternity Care</strong>.
            </div>
          )}
        </div>

        {/* Right: Add / Edit Everyday Need Form */}
        <div className="rounded-4xl bg-peach-light p-6 md:p-8 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-heading text-xl font-bold text-cocoa">
                {editingId ? 'Edit Everyday Need' : 'Add Everyday Need'}
              </h2>
              <p className="text-xs text-cocoa/70">
                Appears in PC Homepage “Shop by Everyday Needs”
              </p>
            </div>
            {editingId && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetForm}
                leadingIcon={<X className="h-3.5 w-3.5" />}
              >
                Cancel
              </Button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Tile Name"
              value={name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="e.g. Diapers & Wipes"
              required
            />

            <Input
              label="Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="diapers-wipes"
              hint="URL path: /category/:slug (lowercase, unique)"
              required
            />

            {/* Department link (required for subcategory row) */}
            <div>
              <label className="mb-1.5 block font-heading text-sm font-semibold text-cocoa">
                Parent Department (Mobile Category)
              </label>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                required
                disabled={parentDepartments.length === 0}
                className="w-full rounded-2xl border-none bg-cream px-4 py-3.5 text-sm font-medium text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest disabled:cursor-not-allowed disabled:opacity-60"
              >
                {parentDepartments.length === 0 ? (
                  <option value="">Create a Mobile Category first</option>
                ) : (
                  parentDepartments.map((dept) => (
                    <option key={dept.id} value={dept.id}>
                      {dept.name}
                      {!dept.is_active ? ' (Hidden)' : ''}
                    </option>
                  ))
                )}
              </select>
              <p className="mt-1 text-[11px] text-cocoa/65">
                Links this tile under Baby Care or Mother Care for product browsing.
              </p>
            </div>

            <div>
              <label className="mb-1.5 block font-heading text-sm font-semibold text-cocoa">
                Description (Optional)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short description shown on the category page..."
                className="w-full resize-none rounded-2xl border-none bg-cream p-3.5 text-sm font-medium text-cocoa placeholder:text-cocoa/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
              />
            </div>

            <Input
              label="Display Order (Left to Right)"
              type="number"
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              placeholder="1"
            />

            {/* Tile Image Upload + Live Preview */}
            <div className="space-y-3 rounded-3xl bg-cream p-4">
              <div className="flex items-center justify-between gap-2">
                <label className="font-heading text-sm font-semibold text-cocoa">
                  Tile Image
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
                    Remove
                  </Button>
                )}
              </div>

              {imageError && (
                <div className="flex items-start gap-2 rounded-2xl bg-[#F8D7DA] p-3 text-xs font-semibold text-[#721C24]">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{imageError}</span>
                </div>
              )}

              <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
                <div className="w-32 shrink-0">
                  <CategoryTile
                    name={name.trim() || 'Everyday Need'}
                    imageUrl={pendingPreviewUrl || imageUrl}
                    colorIndex={Math.max(0, (parseInt(sortOrder, 10) || 1) - 1)}
                  />
                </div>

                <div className="w-full flex-1 space-y-2">
                  <label
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(true);
                    }}
                    onDragLeave={() => setIsDraggingImage(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingImage(false);
                      void handleImageFileSelect(e.dataTransfer.files?.[0]);
                    }}
                    className={`flex min-h-[112px] cursor-pointer flex-col items-center justify-center rounded-2xl px-4 py-4 text-center transition-colors ${
                      isDraggingImage ? 'bg-sage-light' : 'bg-sand/70 hover:bg-sand'
                    }`}
                  >
                    {isUploadingImage ? (
                      <div className="flex flex-col items-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin text-forest" />
                        <span className="text-xs font-bold text-forest">Uploading...</span>
                      </div>
                    ) : (
                      <>
                        <Upload className="mb-1.5 h-5 w-5 text-forest" />
                        <span className="text-xs font-bold text-cocoa">
                          {imageUrl || pendingPreviewUrl
                            ? 'Replace tile image'
                            : 'Choose or drop image'}
                        </span>
                        <span className="mt-0.5 text-[11px] text-cocoa/65">
                          JPG, PNG, WebP · Max 5 MB
                        </span>
                      </>
                    )}
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      disabled={isUploadingImage || isSubmitting}
                      onChange={(e) => void handleImageFileSelect(e.target.files?.[0])}
                      className="sr-only"
                    />
                  </label>
                  <p className="text-[11px] leading-relaxed text-cocoa/70">
                    Best: one product on a clean white/light background so it sits naturally on the
                    cloud base.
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
              <span>Visible on PC Homepage</span>
            </label>

            <div className="pt-2">
              <Button
                variant="primary"
                size="lg"
                fullWidth
                type="submit"
                disabled={isSubmitting || isUploadingImage || parentDepartments.length === 0}
                loading={isSubmitting}
                leadingIcon={editingId ? <Save className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
              >
                {isSubmitting
                  ? 'Saving...'
                  : editingId
                    ? 'Update Everyday Need'
                    : 'Add Everyday Need'}
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {deleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-cocoa/40 p-4"
        >
          <div className="w-full max-w-md rounded-4xl bg-cream p-6 text-cocoa shadow-floating md:p-8">
            <h3 className="font-heading text-xl font-bold text-cocoa">
              Delete "{deleteModal.item.name}"?
            </h3>

            {deleteModal.productCount > 0 ? (
              <div className="my-3 space-y-2 rounded-2xl bg-peach-light p-4 text-xs font-medium text-cocoa">
                <p className="font-bold text-cocoa">
                  This tile currently has {deleteModal.productCount}{' '}
                  {deleteModal.productCount === 1 ? 'product' : 'products'}.
                </p>
                <p className="leading-relaxed text-cocoa/80">
                  Deleting it will remove it from PC “Shop by Everyday Needs” and leave those
                  products uncategorised (they will stay in your inventory).
                </p>
              </div>
            ) : (
              <p className="mt-2 text-xs leading-relaxed text-cocoa/80">
                This will remove "{deleteModal.item.name}" from PC “Shop by Everyday Needs”. This
                action cannot be undone.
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
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                size="sm"
                onClick={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? 'Deleting...' : 'Confirm Delete'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
