import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://uraniwa-shoten.com',
  output: 'static',
  trailingSlash: 'always',
  devToolbar: { enabled: false },
});
