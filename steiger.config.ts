import { defineConfig } from 'steiger'
import fsd from '@feature-sliced/steiger-plugin'

export default defineConfig([
  ...fsd.configs.recommended,
  {
    // shared/ and app/ have no slices, so a public API per folder is not required
    files: ['./src/shared/**', './src/app/**'],
    rules: {
      'fsd/public-api': 'off',
    },
  },
  {
    // Slice mocks live in a separate entry (<slice>/mocks.ts) to keep msw out of the prod bundle
    files: ['./src/app/mocks/**', './src/app/dev/**', './src/**/api/mocks.ts'],
    rules: {
      'fsd/no-public-api-sidestep': 'off',
    },
  },
  {
    // Locales are imported directly so pages stay lazy
    files: ['./src/app/i18n/**'],
    rules: {
      'fsd/no-public-api-sidestep': 'off',
    },
  },
  {
    // Tests reach the shared MSW server (shared/api/mocks/server); it must not be exported from the barrel
    files: ['./src/**/*.test.{ts,tsx}'],
    rules: {
      'fsd/no-public-api-sidestep': 'off',
    },
  },
])
