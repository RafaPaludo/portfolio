// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'
import betterTailwindcss from 'eslint-plugin-better-tailwindcss'
import { getDefaultSelectors } from 'eslint-plugin-better-tailwindcss/api/defaults'

export default withNuxt(
  {
    rules: {
      '@typescript-eslint/no-explicit-any': 'off'
    }
  },
  betterTailwindcss.configs['correctness-error'],
  {
    settings: {
      'better-tailwindcss': {
        entryPoint: 'app/assets/css/main.css',
        selectors: [
          ...getDefaultSelectors(),
          {
            kind: 'attribute',
            name: '^v-bind:ui$',
            match: [{ type: 'objectValues' }]
          }
        ]
      }
    }
  }
)
