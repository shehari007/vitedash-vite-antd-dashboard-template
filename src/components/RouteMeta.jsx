import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { getRouteMeta } from '@/config/seo';
import { getBreadcrumbTrail, getSelectedKey } from '@/layout/navConfig';

/** Find a head tag, creating it the first time it is needed. */
const upsert = (selector, create) => {
  let element = document.head.querySelector(selector);
  if (!element) {
    element = create();
    document.head.appendChild(element);
  }
  return element;
};

const setMeta = (attribute, key, content) => {
  const element = upsert(`meta[${attribute}="${key}"]`, () => {
    const meta = document.createElement('meta');
    meta.setAttribute(attribute, key);
    return meta;
  });
  element.setAttribute('content', content);
};

/**
 * Keeps the document head in step with the route: title, description,
 * canonical URL, and a noindex for pages that should stay out of search.
 *
 * Rendered once, inside the router, and renders nothing itself. The values
 * come from src/config/seo.js, so adding a page there is all the SEO work a
 * new route needs.
 */
const RouteMeta = () => {
  const { pathname } = useLocation();
  const { t } = useTranslation();

  useEffect(() => {
    const trail = getBreadcrumbTrail(pathname, t);
    const meta = getRouteMeta(pathname, {
      fallbackTitle: trail.at(-1)?.label,
      known: Boolean(getSelectedKey(pathname)),
    });

    document.title = meta.title;
    setMeta('name', 'description', meta.description);
    setMeta('property', 'og:title', meta.title);
    setMeta('property', 'og:description', meta.description);
    setMeta('property', 'og:url', meta.canonical);

    upsert('link[rel="canonical"]', () => {
      const link = document.createElement('link');
      link.rel = 'canonical';
      return link;
    }).href = meta.canonical;

    // Matches the default in index.html, so leaving a noindex page restores it.
    setMeta(
      'name',
      'robots',
      meta.noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'
    );
  }, [pathname, t]);

  return null;
};

export default RouteMeta;
