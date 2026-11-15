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
])
