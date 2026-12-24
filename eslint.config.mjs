// @ts-check
import eslintConfigPrettier from 'eslint-config-prettier'
import withNuxt from './.nuxt/eslint.config.mjs'

// Regras do Nuxt + desliga o que conflita com o Prettier
export default withNuxt(eslintConfigPrettier)
