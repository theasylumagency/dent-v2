export const seoCounter = (limit: number) => ({
  afterInput: [{ path: "/components/admin/SeoCounter#SeoCounter", clientProps: { limit } }],
});
