import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { brand } from '@/config/brand';

export interface BreadcrumbItem {
  name: string;
  item: string;
}

export interface ProductJsonLdData {
  name: string;
  description?: string;
  image?: string;
  price: number;
  currency?: string;
  sku?: string;
  inStock?: boolean;
}

export interface SEOHeadProps {
  title?: string;
  description?: string;
  canonicalUrl?: string;
  ogImage?: string;
  ogType?: 'website' | 'product' | 'article';
  product?: ProductJsonLdData;
  breadcrumbs?: BreadcrumbItem[];
}

export const SEOHead: React.FC<SEOHeadProps> = ({
  title,
  description,
  canonicalUrl,
  ogImage,
  ogType = 'website',
  product,
  breadcrumbs,
}) => {
  const location = useLocation();

  useEffect(() => {
    // 1. Update Document Title
    const formattedTitle = title
      ? title.includes(brand.name)
        ? title
        : `${title} | ${brand.name}`
      : `${brand.name} | ${brand.tagline}`;
    document.title = formattedTitle;

    // 2. Meta Description
    const metaDesc =
      description ||
      `${brand.name} - ${brand.description} Same-day hand delivery across ${brand.contact.city}.`;
    updateMeta('name', 'description', metaDesc);

    // 3. Canonical URL
    const canonical =
      canonicalUrl || `https://nestora.pk${location.pathname === '/' ? '' : location.pathname}`;
    updateLink('canonical', canonical);

    // 4. OpenGraph tags
    const image = ogImage || 'https://nestora.pk/logo.png';
    updateMeta('property', 'og:title', formattedTitle);
    updateMeta('property', 'og:description', metaDesc);
    updateMeta('property', 'og:url', canonical);
    updateMeta('property', 'og:image', image);
    updateMeta('property', 'og:type', ogType);
    updateMeta('property', 'og:site_name', brand.name);

    // 5. Twitter Card tags
    updateMeta('name', 'twitter:card', 'summary_large_image');
    updateMeta('name', 'twitter:title', formattedTitle);
    updateMeta('name', 'twitter:description', metaDesc);
    updateMeta('name', 'twitter:image', image);

    // 6. Structured Data (JSON-LD)
    const jsonLdScripts: Element[] = [];

    // Store / LocalBusiness Schema
    const storeSchema = {
      '@context': 'https://schema.org',
      '@type': 'BabyStore',
      name: brand.name,
      description: brand.description,
      url: 'https://nestora.pk',
      logo: 'https://nestora.pk/logo.svg',
      telephone: brand.contact.defaultPhone,
      priceRange: 'PKR',
      currenciesAccepted: 'PKR',
      paymentAccepted: 'Cash on Delivery',
      address: {
        '@type': 'PostalAddress',
        addressLocality: brand.contact.city,
        addressCountry: 'PK',
      },
      areaServed: {
        '@type': 'City',
        name: brand.contact.city,
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
          opens: '09:00',
          closes: '21:00',
        },
      ],
    };
    injectJsonLd('store-jsonld', storeSchema, jsonLdScripts);

    // Organization & WebSite Schema
    const websiteSchema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: brand.name,
      url: 'https://nestora.pk',
      description: brand.description,
      potentialAction: {
        '@type': 'SearchAction',
        target: 'https://nestora.pk/shop?search={search_term_string}',
        'query-input': 'required name=search_term_string',
      },
    };
    injectJsonLd('website-jsonld', websiteSchema, jsonLdScripts);

    // Optional Product Schema
    if (product) {
      const productSchema = {
        '@context': 'https://schema.org',
        '@type': 'Product',
        name: product.name,
        description: product.description || product.name,
        image: product.image ? [product.image] : ['https://nestora.pk/logo.png'],
        sku: product.sku || product.name.toLowerCase().replace(/\s+/g, '-'),
        offers: {
          '@type': 'Offer',
          priceCurrency: product.currency || 'PKR',
          price: product.price,
          availability:
            product.inStock !== false
              ? 'https://schema.org/InStock'
              : 'https://schema.org/OutOfStock',
          itemCondition: 'https://schema.org/NewCondition',
          url: canonical,
          seller: {
            '@type': 'Organization',
            name: brand.name,
          },
        },
      };
      injectJsonLd('product-jsonld', productSchema, jsonLdScripts);
    } else {
      removeJsonLd('product-jsonld');
    }

    // Optional BreadcrumbList Schema
    if (breadcrumbs && breadcrumbs.length > 0) {
      const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: breadcrumbs.map((b, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          name: b.name,
          item: b.item.startsWith('http') ? b.item : `https://nestora.pk${b.item}`,
        })),
      };
      injectJsonLd('breadcrumb-jsonld', breadcrumbSchema, jsonLdScripts);
    } else {
      removeJsonLd('breadcrumb-jsonld');
    }

    return () => {
      // Clean up product & breadcrumb jsonld scripts when leaving page
      removeJsonLd('product-jsonld');
      removeJsonLd('breadcrumb-jsonld');
    };
  }, [title, description, canonicalUrl, ogImage, ogType, product, breadcrumbs, location.pathname]);

  return null;
};

function updateMeta(attr: 'name' | 'property', key: string, content: string): void {
  let el = document.querySelector(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function updateLink(rel: string, href: string): void {
  let el = document.querySelector(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

function injectJsonLd(id: string, data: object, list: Element[]): void {
  let script = document.getElementById(id) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
  list.push(script);
}

function removeJsonLd(id: string): void {
  const script = document.getElementById(id);
  if (script && script.parentNode) {
    script.parentNode.removeChild(script);
  }
}
