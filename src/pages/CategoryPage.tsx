import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCategories, useProducts, useCategoryTileImages } from '@/hooks/useData';
import { useReviewStats } from '@/hooks/useReviewStats';
import { ProductCard } from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/Button';
import { CategoryTile, CategoryTileSkeleton } from '@/components/ui/CategoryTile';
import { SEOHead } from '@/components/seo/SEOHead';

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { categories, loading: categoriesLoading } = useCategories();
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
    return categories
      .filter((c) => c.parent_id === category.parent_id && c.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }, [category, isParent, categories]);

  // Subcategories under this category (if parent)
  const childSubcategories = useMemo(() => {
    if (!category || !isParent) return [];
    return categories
      .filter((c) => c.parent_id === category.id && c.is_active)
      .sort((a, b) => a.sort_order - b.sort_order);
  }, [category, isParent, categories]);

  // ONE extra query for all subcategory tile fallback images
  const { resolveImage } = useCategoryTileImages(childSubcategories, categories);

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

  const hasSubcategories = isParent && childSubcategories.length > 0;
  const topActiveCategories = useMemo(
    () =>
      categories
        .filter((c) => !c.parent_id && c.is_active)
        .sort((a, b) => a.sort_order - b.sort_order),
    [categories]
  );

  if (!categoriesLoading && !category && categories.length > 0) {
    return (
      <div className="bg-cream py-16 text-center md:py-24">
        <SEOHead
          title="Category Not Found | Nestora"
          description="This category could not be found. Browse all mother and baby care essentials on Nestora."
        />
        <div className="mx-auto max-w-lg px-4">
          <div className="mx-auto mb-5 inline-flex h-20 w-20 items-center justify-center rounded-t-full rounded-b-3xl bg-peach-light font-heading text-2xl font-extrabold text-forest">
            404
          </div>
          <h1 className="font-heading text-3xl font-bold text-cocoa">Category Not Found</h1>
          <p className="mt-3 text-sm leading-relaxed text-cocoa/80 sm:text-base">
            We couldn&apos;t find that category. It may have been moved or renamed.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Button to="/shop" variant="primary" size="md">
              Browse All Essentials
            </Button>
            <Button to="/" variant="sand" size="md">
              Back to Home
            </Button>
          </div>

          {topActiveCategories.length > 0 && (
            <div className="mt-10 rounded-4xl bg-sand/75 p-5">
              <span className="text-xs font-bold uppercase tracking-wider text-forest">
                Explore Active Categories
              </span>
              <div className="mt-3 flex flex-wrap justify-center gap-2">
                {topActiveCategories.map((cat) => (
                  <Button
                    key={cat.id}
                    to={`/category/${cat.slug}`}
                    variant="soft"
                    size="sm"
                    className="!bg-cream"
                  >
                    {cat.name}
                  </Button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-cream py-4 md:py-10">
      <SEOHead
        title={`${categoryTitle} | Lahore Same-Day Delivery`}
        description={
          category?.description ||
          `Gentle ${categoryTitle.toLowerCase()} essentials delivered same-day in Lahore.`
        }
        breadcrumbs={breadcrumbs}
      />

      <div className="mx-auto w-full max-w-[75rem] px-4 sm:px-6 lg:px-8">
        {/* Single-line Breadcrumb: Home / Shop / <current> with 44px tap targets and truncation */}
        <nav
          aria-label="Breadcrumb"
          className="flex min-w-0 items-center gap-1.5 py-1 text-sm text-cocoa"
        >
          <Link
            to="/"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg font-semibold text-forest transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            Home
          </Link>
          <span className="shrink-0 opacity-50" aria-hidden="true">
            /
          </span>
          <Link
            to="/shop"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-lg font-semibold text-forest transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
          >
            Shop
          </Link>
          {parentCategory && (
            <>
              <span className="shrink-0 opacity-50" aria-hidden="true">
                /
              </span>
              <Link
                to={`/category/${parentCategory.slug}`}
                className="inline-flex min-h-[44px] shrink-0 items-center rounded-lg px-1 font-semibold text-forest transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
              >
                {parentCategory.name}
              </Link>
            </>
          )}
          <span className="shrink-0 opacity-50" aria-hidden="true">
            /
          </span>
          <strong className="min-w-0 truncate font-bold text-cocoa">{categoryTitle}</strong>
        </nav>

        {/* Page Heading */}
        <header className="pb-5 pt-2">
          <h1 className="break-words font-heading text-[clamp(1.75rem,6.5vw,2.5rem)] font-semibold leading-[1.15] text-cocoa">
            {categoryTitle}
          </h1>
          {hasSubcategories && (
            <p className="mt-1.5 text-sm text-cocoa/85 sm:text-base">
              Shop {categoryTitle} by need
            </p>
          )}
          {!hasSubcategories && category?.description && (
            <p className="mt-1.5 max-w-2xl text-sm text-cocoa/80 sm:text-base">
              {category.description}
            </p>
          )}
        </header>

        {/* SUBCATEGORY VIEW: Sibling Soft Pills in a single horizontal scroll row (no 3-line wrap on phones) */}
        {!isParent && parentCategory && siblingSubcategories.length > 0 && (
          <div className="mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            <Link
              to={`/category/${parentCategory.slug}`}
              className="inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-pill bg-sand px-4 py-2 text-xs font-bold text-cocoa transition-colors hover:bg-peach-light focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest"
            >
              All {parentCategory.name}
            </Link>
            {siblingSubcategories.map((sibling) => {
              const isCurrent = sibling.slug === slug;
              return (
                <Link
                  key={sibling.id}
                  to={`/category/${sibling.slug}`}
                  className={`inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-pill px-4 py-2 text-xs font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-forest ${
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

        {/* PARENT VIEW: Shared CategoryTile List directly under heading (no wrapper card) */}
        {categoriesLoading ? (
          <ul className="category-tile-grid mb-8" aria-label="Loading subcategories">
            {[0, 1, 2, 3].map((i) => (
              <li key={i}>
                <CategoryTileSkeleton />
              </li>
            ))}
          </ul>
        ) : hasSubcategories ? (
          <ul className="category-tile-grid mb-8" aria-label="Subcategories">
            {childSubcategories.map((child) => (
              <li key={child.id}>
                <CategoryTile
                  name={child.name}
                  to={`/category/${child.slug}`}
                  imageUrl={resolveImage(child)}
                />
              </li>
            ))}
          </ul>
        ) : null}

        {/* Products Section Header */}
        <div className="mb-4 mt-8 flex items-baseline justify-between gap-3">
          <h2 className="break-words font-heading text-[clamp(1.25rem,4.8vw,1.6rem)] font-semibold leading-[1.2] text-cocoa">
            {isParent ? `All ${categoryTitle} products` : `${categoryTitle} products`}
          </h2>
          {!productsLoading && (
            <span className="shrink-0 rounded-pill bg-sand px-3 py-1 text-xs font-bold text-cocoa/80">
              {products.length} {products.length === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>

        {/* Product Grid: 2 columns on phones, 3 at 768px, 4 at 1024px+ */}
        {productsLoading ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-[3/4] animate-pulse rounded-4xl bg-sand/70"
              />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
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
                compactOnMobile
              />
            ))}
          </div>
        ) : (
          <div className="rounded-4xl bg-sand p-8 text-center sm:p-10">
            <p className="font-heading text-base font-bold text-cocoa sm:text-lg">
              No products in this category yet
            </p>
            <p className="mt-1.5 text-xs text-cocoa/75 sm:text-sm">
              Explore all our mother and baby care essentials in the shop.
            </p>
            <div className="mt-5">
              <Button to="/shop" variant="primary" size="md">
                Browse Shop
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
