import { defineConfig } from 'vitest/config'

// ponytail: tests need none of the app's Vite plugins (Start, devtools, Tailwind), so they get their own config
export default defineConfig({
  // some SEO tests parse all 48 built pages with jsdom, which takes longer than the 5s default
  test: { include: ['tests/**/*.test.ts', 'src/**/*.test.{ts,tsx}'], testTimeout: 30_000 },
})
