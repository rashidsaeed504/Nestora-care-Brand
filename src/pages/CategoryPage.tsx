import React, { useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { useCategories, useProducts } from '@/hooks/useData';
import { useReviewStats } from '@/hooks/useReviewStats';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { ArchTile } from '@/components/ui/ArchTile';
import { copy } from '@/config/copy';
import { SEOHead } from '@/components/seo/SEOHead';

const tileColors: Array<'peach-light' | 'sage-light' | 'sand' | 'peach'> = [
  'peach-light',
  'sage-light',
  'sand',
  'peach',
];

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categories } = useCategories();
  const { products, loading: productsLoading } = useProducts({
    categorySlug: slug,
  });

  const category = categories.find((c) => c.slug === slug);
  const isParent = !category?.parent_id;

  // If this is a subcategory, find its parent and sibling subcategories
  const parentCategory = useMemo(() => {
    if (!category || isParent) return null;
    return categories.find((c) => c.id === category.parent_id) || null;
  }, [category, isParent, categories]);

  const siblingSubcategories = useMemo(() => {
    if (!category || isParent) return [];
    return categories.filter((c) => c.parent_id === category.parent_id);
  }, [category, isParent, categories]);

  // If this is a parent category, find its child subcategories
  const childSubcategories = useMemo(() => {
    if (!category || !isParent) return [];
    return categories.filter((c) => c.parent_id === category.id);
  }, [category, isParent, categories]);

  const categoryTitle = category ? category.name : 'Care Essentials';

  const productIds = useMemo(() => products.map((p) => p.id), [products]);
  const { statsMap } = useReviewStats(productIds);

  const breadcrumbs = useMemo(() => {
    const list = [
      { name: 'Home', item: '/' },
      { name: 'Shop', item: '/shop' },
    ];
    if (parentCategory) {
      list.push({ name: parentCategory.name, item: `/category/${parentCategory.slug}` });
    }
    if (category) {
      list.push({ name: category.name, item: `/category/${category.slug}` });
    }
    return list;
  }, [parentCategory, category]);

  return (
    <div className="bg-cream py-10 md:py-16">
      <SEOHead
        title={`${categoryTitle} | Lahore Same-Day Delivery`}
        description={
          category?.description ||
          `Gentle ${categoryTitle.toLowerCase()} essentials delivered same-day in Lahore.`
        }
        breadcrumbs={breadcrumbs}
      />
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        {/* Back and Breadcrumb Row: Solid blocks, no borders */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <Button to="/shop" variant="ghost" size="sm" icon={<ArrowLeft className="h-4 w-4" />}>
            <span>{copy.common.backToHome}</span>
          </Button>

          {/* Visible Breadcrumb Bar: Shop › Parent › Child */}
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs font-semibold text-cocoa/70">
            <Link to="/shop" className="hover:text-forest transition-colors">
              Shop
            </Link>
            {parentCategory && (
              <>
                <ChevronRight className="h-3 w-3 text-cocoa/40" />
                <Link
                  to={`/category/${parentCategory.slug}`}
                  className="hover:text-forest transition-colors"
                >
                  {parentCategory.name}
                </Link>
              </>
            )}
            <ChevronRight className="h-3 w-3 text-cocoa/40" />
            <span className="font-bold text-forest">{categoryTitle}</span>
          </nav>
        </div>

        {/* Category Header */}
        <div className="mb-8 text-center sm:text-left">
          <span className="text-xs font-bold uppercase tracking-wider text-forest">
            {isParent ? 'Category' : `Subcategory · ${parentCategory?.name || 'Department'}`}
          </span>
          <h1 className="mt-1 font-heading text-3xl font-bold text-cocoa sm:text-4xl md:text-5xl">
            {categoryTitle}
          </h1>
          {category?.description && (
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-cocoa/80">
              {category.description}
            </p>
          )}
        </div>

        {/* SUBCATEGORY VIEW: Sibling Soft Pills (Shop › Parent › Child) */}
        {!isParent && parentCategory && (
          <div className="mb-10 flex flex-wrap items-center gap-2">
            <Link
              to={`/category/${parentCategory.slug}`}
              className="rounded-pill bg-sand px-3.5 py-1.5 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light"
            >
              All {parentCategory.name}
            </Link>
            {siblingSubcategories.map((sibling) => {
              const isCurrent = sibling.slug === slug;
              return (
                <Link
                  key={sibling.id}
                  to={`/category/${sibling.slug}`}
                  className={`rounded-pill px-3.5 py-1.5 text-xs font-bold transition-all ${
                    isCurrent
                      ? 'bg-forest text-cream'
                      : 'bg-sand text-cocoa hover:bg-peach-light'
                  }`}
                >
                  {sibling.name}
                </Link>
              );
            })}
          </div>
        )}

        {/* PARENT VIEW: Subcategory Tiles (Alternate Arch Shapes) */}
        {isParent && childSubcategories.length > 0 && (
          <div className="mb-14 space-y-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-forest">
                Explore Subcategories
              </span>
              <h2 className="font-heading text-xl font-bold text-cocoa sm:text-2xl">
                Specialized in {categoryTitle}
              </h2>
            </div>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {childSubcategories.map((child, index) => (
                <ArchTile
                  key={child.id}
                  title={child.name}
                  description={child.description || undefined}
                  shapeVariant={index % 2 === 0 ? 'arch-top' : 'arch-bottom'}
                  bgColor={tileColors[index % tileColors.length]}
                  to={`/category/${child.slug}`}
                />
              ))}
            </div>
          </div>
        )}

        {/* Products Section Header */}
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold text-cocoa sm:text-2xl">
              {isParent ? `All ${categoryTitle} Essentials` : `${categoryTitle} Products`}
            </h2>
            <p className="text-xs text-cocoa/60">
              {isParent
                ? 'Showing essentials from this department and its subcategories'
                : `Verified genuine products in ${categoryTitle}`}
            </p>
          </div>
          <span className="rounded-pill bg-sand px-3 py-1 text-xs font-bold text-cocoa/80">
            {products.length} {products.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        {/* Product Grid */}
        {productsLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-96 animate-pulse rounded-4xl bg-peach-light/60 p-4 opacity-70"
              />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                name={product.name}
                slug={product.slug}
                price={Number(product.price)}
                compareAtPrice={product.compare_at_price ? Number(product.compare_at_price) : null}
                imageUrl={product.images?.[0] || '/placeholder-baby-wash.svg'}
                categoryName={product.category?.name || category?.name}
                badge={product.is_featured ? 'Featured' : undefined}
                stock={product.stock}
                ratingAvg={statsMap[product.id]?.rating_avg}
                ratingCount={statsMap[product.id]?.rating_count}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-4xl bg-sand p-10 text-center">
            <p className="text-base font-semibold text-cocoa">
              No products available in this category yet.
            </p>
            <div className="mt-4">
              <Button to="/shop" variant="primary" size="md">
                Browse All Products
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
