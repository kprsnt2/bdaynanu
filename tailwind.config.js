/**
 * Tailwind is compiled at build time (instead of the CDN) so the site is faster and the
 * Android app works offline. Every class name lives as a full string in these files.
 * @type {import('tailwindcss').Config}
 */
export default {
  content: ['./index.html', './*.tsx', './{components,config,hooks,utils}/**/*.{ts,tsx}'],
  theme: { extend: {} },
  plugins: [],
};
