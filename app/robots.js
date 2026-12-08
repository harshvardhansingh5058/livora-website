const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3001'
).replace(/\/+$/, '');

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/my-dashboard',
          '/wishlist',
          '/login-register',
          '/login',
          '/register',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
