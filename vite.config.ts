import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2,json,wasm}'],
        // Firebase's sign-in pages are proxied through /__/auth and must reach the network, not the app shell.
        navigateFallbackDenylist: [/^\/__\//],
      },
      manifest: {
        name: 'Swolemate',
        short_name: 'Swolemate',
        description: 'Träning och kost för dig och gymgänget',
        lang: 'sv',
        start_url: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#F1F2EE',
        theme_color: '#F1F2EE',
        icons: [
          { src: 'pwa-192x192.png', sizes: '192x192', type: 'image/png' },
          { src: 'pwa-512x512.png', sizes: '512x512', type: 'image/png' },
          { src: 'maskable-icon-512x512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
})
