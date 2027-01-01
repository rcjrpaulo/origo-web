// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2026-12-24',

  // SPA, as in the original project (Nuxt 2 with `ssr: false`)
  ssr: false,

  modules: ['@pinia/nuxt', '@nuxt/eslint'],

  css: ['bootstrap/dist/css/bootstrap.min.css', 'vue-multiselect/dist/vue-multiselect.css'],

  runtimeConfig: {
    public: {
      // Override with the NUXT_PUBLIC_API_BASE environment variable
      apiBase: 'http://127.0.0.1:8000/api/v1',
    },
  },

  app: {
    head: {
      title: 'origo-web',
      htmlAttrs: { lang: 'pt-BR' },
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '' },
      ],
      link: [{ rel: 'icon', type: 'image/x-icon', href: '/favicon.ico' }],
    },
  },
});
