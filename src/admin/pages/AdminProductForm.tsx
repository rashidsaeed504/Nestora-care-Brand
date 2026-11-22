import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import {
  createProduct,
  updateProduct,
  getAdminCategories,
  getAdminProducts,
  type ProductFormData,
} from '@/admin/lib/adminApi';
import type { CategoryRow } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { ImageUploader } from '@/admin/components/ImageUploader';

export const AdminProductForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const isEditing = Boolean(id);

  const [categories, setCategories] = useState<CategoryRow[]>([]);
  const [loading, setLoading] = useState(isEditing);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [categoryId, setCategoryId] = useState<string>('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState<string>('');
  const [compareAtPrice, setCompareAtPrice] = useState<string>('');
  const [stock, setStock] = useState<string>('10');
  const [images, setImages] = useState<string[]>([]);
  const [isActive, setIsActive] = useState(true);
  const [isFeatured, setIsFeatured] = useState(false);

  // Group categories by parent for organized selection
  const groupedCategories = useMemo(() => {
    const parents = categories
      .filter((c) => !c.parent_id)
      .sort((a, b) => a.sort_order - b.sort_order);

    const subByParent: Record<string, CategoryRow[]> = {};
    for (const c of categories) {
      if (c.parent_id) {
        if (!subByParent[c.parent_id]) subByParent[c.parent_id] = [];
        subByParent[c.parent_id].push(c);
      }
    }
    for (const pid of Object.keys(subByParent)) {
      subByParent[pid].sort((a, b) => a.sort_order - b.sort_order);
    }
    return { parents, subByParent };
  }, [categories]);

  useEffect(() => {
    async function init() {
      try {
        const cats = await getAdminCategories();
        setCategories(cats);

        if (isEditing && id) {
          const allProds = await getAdminProducts();
          const existing = allProds.find((p) => p.id === id);
          if (existing) {
            setName(existing.name);
            setSlug(existing.slug);
            setCategoryId(existing.category_id || '');
            setDescription(existing.description || '');
            setPrice(String(existing.price));
            setCompareAtPrice(existing.compare_at_price ? String(existing.compare_at_price) : '');
            setStock(String(existing.stock));
            setImages(existing.images || []);
            setIsActive(existing.is_active);
            setIsFeatured(existing.is_featured);
          } else {
            setError('Product not found.');
          }
        }
      } catch (err: unknown) {
        setError(err instanceof Error ? err.message : 'Failed to load form data');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [id, isEditing]);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setName(val);
    if (!isEditing) {
      // Auto-generate clean URL slug
      const generated = val
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setSlug(generated);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !slug.trim() || !price) {
      setError('Please provide product name, slug, and price.');
      return;
    }

    const numericPrice = parseFloat(price);
    const numericStock = parseInt(stock, 10);
    const numericCompare = compareAtPrice ? parseFloat(compareAtPrice) : null;

    if (isNaN(numericPrice) || numericPrice < 0) {
      setError('Please enter a valid price in PKR.');
      return;
    }

    if (numericCompare !== null && numericCompare < numericPrice) {
      setError('Compare-at price cannot be lower than the selling price.');
      return;
    }

    setSubmitting(true);
    setError(null);

    const payload: ProductFormData = {
      name: name.trim(),
      slug: slug.trim().toLowerCase(),
      category_id: categoryId || null,
      description: description.trim() || null,
      price: numericPrice,
      compare_at_price: numericCompare,
      stock: isNaN(numericStock) ? 0 : Math.max(0, numericStock),
      images: images.length > 0 ? images : ['/placeholder-baby-wash.svg'],
      is_active: isActive,
      is_featured: isFeatured,
    };

    try {
      if (isEditing && id) {
        await updateProduct(id, payload);
      } else {
        await createProduct(payload);
      }
      navigate('/admin/products');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save product');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-sm font-bold text-cocoa">Loading product details...</div>
    );
  }

  return (
    <div className="max-w-3xl space-y-6">
      {/* Back button */}
      <div>
        <Button
          to="/admin/products"
          variant="ghost"
          size="sm"
          icon={<ArrowLeft className="h-4 w-4" />}
        >
          <span>Back to Products</span>
        </Button>
      </div>

      <div className="rounded-4xl bg-sand p-6 text-cocoa md:p-10">
        <h1 className="mb-6 font-heading text-2xl font-bold sm:text-3xl">
          {isEditing ? 'Edit Product' : 'Create New Essential'}
        </h1>

        {error && (
          <div className="mb-6 flex items-start gap-2.5 rounded-2xl bg-[#F8D7DA] p-4 text-xs font-semibold text-[#721C24]">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Images Uploader */}
          <div className="rounded-3xl bg-cream p-5">
            <ImageUploader images={images} onChange={setImages} maxImages={6} />
          </div>

          {/* Basic Details */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Product Name"
              value={name}
              onChange={handleNameChange}
              placeholder="e.g. Gentle Chamomile Baby Wash (300ml)"
              required
            />

            <Input
              label="URL Slug"
              value={slug}
              onChange={(e) => setSlug(e.target.value)}
              placeholder="gentle-baby-wash"
              hint="Unique product identifier in URL"
              required
            />
          </div>

          {/* Category Dropdown: Grouped by Parent, selecting parent allowed */}
          <div>
            <label className="mb-1.5 block font-heading text-sm font-semibold text-cocoa">
              Category
            </label>
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="w-full rounded-2xl border-none bg-cream px-4 py-3.5 text-sm font-medium text-cocoa focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              <option value="">Uncategorised (No Category)</option>
              {groupedCategories.parents.map((parent) => {
                const subs = groupedCategories.subByParent[parent.id] || [];
                return (
                  <React.Fragment key={parent.id}>
                    <option value={parent.id} className="font-bold text-cocoa">
                      {parent.name} {subs.length > 0 ? '(Parent Category)' : ''}
                    </option>
                    {subs.map((sub) => (
                      <option key={sub.id} value={sub.id} className="text-cocoa/90">
                        &nbsp;&nbsp;&nbsp;&nbsp;↳ {sub.name}
                      </option>
                    ))}
                  </React.Fragment>
                );
              })}
            </select>
            <p className="mt-1 text-[11px] text-cocoa/60">
              Select a top-level parent category or a specific subcategory.
            </p>
          </div>

          {/* Pricing & Stock */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <Input
              label="Price (Rs.)"
              type="number"
              step="1"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="1450"
              required
            />

            <Input
              label="Compare-at Price (Rs.)"
              type="number"
              step="1"
              value={compareAtPrice}
              onChange={(e) => setCompareAtPrice(e.target.value)}
              placeholder="1750"
              hint="Optional original price"
            />

            <Input
              label="Available Stock"
              type="number"
              step="1"
              min="0"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="20"
              required
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1.5 block font-heading text-sm font-semibold text-cocoa">
              Product Description
            </label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe gentle ingredients, usage recommendations, and size details..."
              className="w-full resize-none rounded-2xl border-none bg-cream p-4 text-sm font-medium text-cocoa placeholder:text-cocoa/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            />
          </div>

          {/* Toggles */}
          <div className="flex flex-wrap gap-6 rounded-3xl bg-cream p-5">
            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-cocoa">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded accent-forest"
              />
              <span>Visible in Storefront</span>
            </label>

            <label className="flex cursor-pointer items-center gap-2.5 text-sm font-bold text-cocoa">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="h-4 w-4 cursor-pointer rounded accent-forest"
              />
              <span>Feature on Home Page</span>
            </label>
          </div>

          {/* Submit Button */}
          <div className="pt-2">
            <Button variant="primary" size="lg" fullWidth type="submit" disabled={submitting}>
              <Save className="h-4 w-4" />
              <span>
                {submitting
                  ? 'Saving Essential...'
                  : isEditing
                    ? 'Update Product'
                    : 'Create Product'}
              </span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
