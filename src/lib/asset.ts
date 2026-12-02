/** Resolves a public/ asset path against the deploy base (Vercel "/" or GitHub Pages "/repo/"). */
export const asset = (p: string) => `${import.meta.env.BASE_URL}${p.replace(/^\//, '')}`;
