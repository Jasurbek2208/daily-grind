import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import path from 'path';

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: 'prompt',
      includeAssets: [
        'icons/apple-touch-icon.svg',
        'favicon.svg',
        'robots.txt',
        'sitemap.xml'
      ],
      manifest: {
        id: '/',
        name: 'Daily Grind — Calisthenics, Streak & Nutrition Tracker',
        short_name: 'Daily Grind',
        description:
          'Track pushups, squats, pullups, burpees, planks and your daily streak. Log meals, hit macros, chat with an AI coach, unlock achievements and compete with friends — fully offline-ready.',
        theme_color: '#00e5a0',
        background_color: '#07071a',
        display: 'standalone',
        display_override: ['window-controls-overlay', 'standalone', 'minimal-ui', 'browser'],
        orientation: 'portrait',
        scope: '/',
        start_url: '/?source=pwa',
        lang: 'en',
        dir: 'ltr',
        categories: ['fitness', 'health', 'lifestyle', 'sports', 'productivity'],
        prefer_related_applications: false,
        related_applications: [
          {
            platform: 'play',
            url: 'https://play.google.com/store/apps/details?id=app.web.daily_grind_f3ad6.twa',
            id: 'app.web.daily_grind_f3ad6.twa'
          }
        ],
        icons: [
          {
            src: '/icons/pwa-192x192.svg',
            sizes: '192x192',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: '/icons/pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'any'
          },
          {
            src: '/icons/maskable-icon-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            purpose: 'maskable'
          },
          {
            src: '/icons/apple-touch-icon.svg',
            sizes: '180x180',
            type: 'image/svg+xml',
            purpose: 'any'
          }
        ],
        shortcuts: [
          {
            name: 'Today',
            short_name: 'Today',
            description: 'Open today’s workout log',
            url: '/?screen=today&source=shortcut',
            icons: [{ src: '/icons/pwa-192x192.svg', sizes: '192x192', type: 'image/svg+xml' }]
          },
          {
            name: 'Stats',
            short_name: 'Stats',
            description: 'View your weekly stats and streak',
            url: '/stats?source=shortcut',
            icons: [{ src: '/icons/pwa-192x192.svg', sizes: '192x192', type: 'image/svg+xml' }]
          },
          {
            name: 'Nutrition',
            short_name: 'Food',
            description: 'Log meals and track macros',
            url: '/nutrition?source=shortcut',
            icons: [{ src: '/icons/pwa-192x192.svg', sizes: '192x192', type: 'image/svg+xml' }]
          },
          {
            name: 'AI Coach',
            short_name: 'Coach',
            description: 'Chat with your AI fitness coach',
            url: '/coach?source=shortcut',
            icons: [{ src: '/icons/pwa-192x192.svg', sizes: '192x192', type: 'image/svg+xml' }]
          },
          {
            name: 'Friends',
            short_name: 'Friends',
            description: 'See friends activity & leaderboard',
            url: '/friends?source=shortcut',
            icons: [{ src: '/icons/pwa-192x192.svg', sizes: '192x192', type: 'image/svg+xml' }]
          }
        ],
        screenshots: [
          {
            src: '/icons/pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            form_factor: 'narrow',
            label: 'Daily Grind home screen — workout streak and progress'
          },
          {
            src: '/icons/pwa-512x512.svg',
            sizes: '512x512',
            type: 'image/svg+xml',
            form_factor: 'wide',
            label: 'Daily Grind desktop dashboard — workouts, macros and AI coach'
          }
        ],
        share_target: {
          action: '/?share',
          method: 'GET',
          params: {
            title: 'title',
            text: 'text',
            url: 'url'
          }
        }
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg,woff2}'],
        maximumFileSizeToCacheInBytes: 5 * 1024 * 1024, // 5MB
        runtimeCaching: [
          // Firestore — Network first, cache as fallback
          {
            urlPattern: /^https:\/\/firestore\.googleapis\.com\/.*/i,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'firestore-cache',
              networkTimeoutSeconds: 5,
              expiration: {
                maxEntries: 100,
                maxAgeSeconds: 60 * 60 * 24 // 1 day
              }
            }
          },
          // Firebase Auth
          {
            urlPattern: /^https:\/\/(securetoken|identitytoolkit)\.googleapis\.com\/.*/i,
            handler: 'NetworkOnly'
          },
          // Google Fonts
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-cache',
              expiration: {
                maxEntries: 10,
                maxAgeSeconds: 60 * 60 * 24 * 365 // 1 year
              }
            }
          },
          // DeepSeek API — Network only (live AI calls)
          {
            urlPattern: /^https:\/\/api\.deepseek\.com\/.*/i,
            handler: 'NetworkOnly'
          },
          // Images
          {
            urlPattern: /\.(?:png|jpg|jpeg|svg|webp)$/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache',
              expiration: {
                maxEntries: 60,
                maxAgeSeconds: 60 * 60 * 24 * 30
              }
            }
          }
        ],
        // Skip navigation requests for the workbox so React Router works
        navigateFallbackDenylist: [/^\/api/, /^\/__/]
      },
      devOptions: {
        enabled: false // PWA active only in production
      }
    })
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src')
    }
  },
  server: {
    port: 5179,
    host: true
  },
  build: {
    target: 'es2020',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/firebase')) return 'firebase-vendor';
          if (
            id.includes('node_modules/react-router') ||
            id.match(/node_modules[\\/]react(-dom)?[\\/]/)
          ) {
            return 'react-vendor';
          }
          if (id.includes('node_modules/recharts')) return 'charts-vendor';
          return undefined;
        }
      }
    }
  }
});
