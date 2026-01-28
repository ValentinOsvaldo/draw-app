// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

export default withNuxt().append({
  // Your custom configs here
  plugins: ['prettier'],
  rules: {
    'prettier/prettier': 'warn'
  }
})
