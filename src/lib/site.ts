export function siteOrigin() {
  const productionHost = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return new URL(
    process.env.SITE_URL ||
      (productionHost ? `https://${productionHost}` : "http://localhost:3000"),
  );
}
