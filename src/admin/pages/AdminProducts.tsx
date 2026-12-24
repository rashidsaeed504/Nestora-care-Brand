import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Edit2, Trash2, Eye, EyeOff, Search } from 'lucide-react';
import { formatPKR } from '@/lib/format';
import { getAdminProducts, toggleProductActive, deleteProduct } from '@/admin/lib/adminApi';
import type { ProductWithCategory } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { Pill } from '@/components/ui/Pill';

export const AdminProducts: React.FC = () => {
  const [products, setProducts] = useState<ProductWithCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const fetchProducts = async () => {
    setLoading(true);
    setActionError(null);
    try {
      const data = await getAdminProducts();
      setProducts(data);
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleToggleActive = async (id: string, current: boolean) => {
    try {
      await toggleProductActive(id, !current);
      setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, is_active: !current } : p)));
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to update visibility');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"? This cannot be undone.`)) {
      return;
    }
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err: unknown) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete product');
    }
  };

  const filtered = products.filter(
    (p) =>
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.slug.toLowerCase().includes(search.toLowerCase()) ||
      (p.category?.name && p.category.name.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-forest">
            Catalog Management
          </span>
          <h1 className="mt-1 font-heading text-3xl font-extrabold text-cocoa">
            Products ({products.length})
          </h1>
        </div>

        <Button
          to="/admin/products/new"
          variant="primary"
          size="md"
          icon={<Plus className="h-4 w-4" />}
        >
          <span>Create Product</span>
        </Button>
      </div>

      {actionError && (
        <div className="rounded-2xl bg-[#F8D7DA] p-4 text-xs font-semibold text-[#721C24]">
          {actionError}
        </div>
      )}

      {/* Filter Bar */}
      <div className="flex items-center gap-3">
        <div className="relative max-w-md flex-1">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-cocoa/45" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, category, or slug..."
            className="w-full rounded-2xl border-none bg-sand py-2.5 pl-11 pr-4 text-xs font-medium text-cocoa placeholder:text-cocoa/45 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          />
        </div>
      </div>

      {/* Products Table/Cards */}
      {loading ? (
        <div className="animate-pulse space-y-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-20 rounded-3xl bg-sand/60" />
          ))}
        </div>
      ) : filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((product) => (
            <div
              key={product.id}
              className={`flex flex-col justify-between gap-4 rounded-3xl p-4 transition-colors sm:flex-row sm:items-center ${
                product.is_active ? 'bg-sand' : 'bg-sand/40 opacity-70'
              }`}
            >
              {/* Product Info */}
              <div className="flex min-w-0 items-center gap-3.5">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-sage-light p-1">
                  <img
                    src={product.images?.[0] || '/placeholder-baby-wash.svg'}
                    alt={product.name}
                    className="h-full w-full object-contain"
                  />
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="max-w-xs truncate font-heading text-sm font-bold text-cocoa">
                      {product.name}
                    </h3>
                    {product.is_featured && (
                      <Pill variant="forest" size="xs">
                        Featured
                      </Pill>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs font-medium text-cocoa/60">
                    {product.category?.name || 'Uncategorized'} • Stock: {product.stock}
                  </p>
                </div>
              </div>

              {/* Price & Actions */}
              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <div className="text-right sm:pr-4">
                  <div className="font-heading text-sm font-bold text-forest">
                    {formatPKR(Number(product.price))}
                  </div>
                  {product.compare_at_price && (
                    <div className="text-[10px] text-cocoa/40 line-through">
                      {formatPKR(Number(product.compare_at_price))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleToggleActive(product.id, product.is_active)}
                    title={product.is_active ? 'Hide from store' : 'Show in store'}
                    className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-2xl bg-cream text-cocoa transition-colors hover:bg-peach-light"
                  >
                    {product.is_active ? (
                      <Eye className="h-4 w-4 text-forest" />
                    ) : (
                      <EyeOff className="h-4 w-4 text-cocoa/40" />
                    )}
                  </button>

                  <Link
                    to={`/admin/products/${product.id}/edit`}
                    className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-2xl bg-cream text-cocoa transition-colors hover:bg-peach-light"
                    title="Edit product"
                  >
                    <Edit2 className="h-4 w-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => handleDelete(product.id, product.name)}
                    title="Delete product"
                    className="flex h-10 w-10 min-h-10 min-w-10 items-center justify-center rounded-2xl bg-cream text-cocoa/50 transition-colors hover:bg-[#F8D7DA] hover:text-[#B33A3A]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-4xl bg-sand p-12 text-center text-xs text-cocoa/70">
          No products found. Click "Create Product" to add mother and baby care essentials.
        </div>
      )}
    </div>
  );
};
