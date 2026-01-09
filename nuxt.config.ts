import tailwindcss from "@tailwindcss/vite"


export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },
  runtimeConfig: {
    kafkaBrokers: '',
  },
    vite: {
    plugins: [tailwindcss()],
    build: {
      sourcemap: false,
    },
  },
  css: ['~/assets/css/main.css'],
  modules: ['@pinia/nuxt'],
})
