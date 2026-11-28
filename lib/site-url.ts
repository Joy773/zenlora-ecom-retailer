const productionDomain = process.env.VERCEL_PROJECT_PRODUCTION_URL;
export const siteUrl = new URL(process.env.SITE_URL ||
  (productionDomain ? `https://${productionDomain}` : process.env.AUTH_URL || "http://localhost:3000"));
