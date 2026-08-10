// Auth configuration for dynamic URL management
export const getSiteUrl = (): string => {
  // Production URL for deployment
  const productionUrl = 'https://flower-shop-delta-lemon.vercel.app';
  
  // Use environment variable if available, otherwise use current origin
  const siteUrl = import.meta.env.VITE_SITE_URL || window.location.origin;
  
  // If we're in production or if the env var is explicitly set, use it
  if (import.meta.env.VITE_SITE_URL) {
    return import.meta.env.VITE_SITE_URL;
  }
  
  // If running on localhost, use production URL for email redirects
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return productionUrl;
  }
  
  // Otherwise use current origin
  return window.location.origin;
};

export const getAuthRedirectUrl = (): string => {
  return getSiteUrl() + '/#/';
};
