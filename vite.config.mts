import { defineConfig, loadEnv } from "vite";
import vue from "@vitejs/plugin-vue";
import tailwindcss from "@tailwindcss/vite";
import loadVersion from "vite-plugin-package-version";
import path from "node:path";
import fs from "node:fs";
import { visualizer } from "rollup-plugin-visualizer";
import VueRouter from "vue-router/vite";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { PrimeVueResolver } from "@primevue/auto-import-resolver";
import { VitePWA } from "vite-plugin-pwa";
import { msw } from "msw/vite";

const now = Date.now();

// buildTime scritto da generate-version.js (prebuild): lo stesso valore finisce
// nel bundle e in version.json, per rilevare le nuove versioni a runtime.
const readBuildTime = (): string => {
  try {
    return JSON.parse(fs.readFileSync("public/version.json", "utf8")).buildTime;
  } catch {
    return String(now);
  }
};

// https://vite.dev/config/
export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  return {
    base: env.VITE_BASE_PATH || "/",
    define: {
      __APP_BUILD_TIME__: JSON.stringify(readBuildTime()),
    },
    plugins: [
      VueRouter({
        dts: "src/typed-router.d.ts",
      }),
      vue(),
      tailwindcss(),
      // Serve mockServiceWorker.js solo in dev: niente file in public/ né nella build
      command === "serve" && msw({ mode: "worker-only" }),
      loadVersion(),
      AutoImport({
        include: [
          /\.[tj]sx?$/, // .ts, .tsx, .js, .jsx
          /\.vue$/,
          /\.vue\?vue/, // .vue
          /\.md$/, // .md
        ],
        imports: [
          // Presets
          "vue",
          "vue-router",
          "vue-i18n",
          "@vueuse/core",
          "pinia",
          { "@vueuse/core": ["useDateFormat", "useFullscreen", "useStorage", "useWebSocket", "useIntervalFn"] },
          { "@/plugins/dayjs": [["default", "dayjs"]] },
          // Composable PrimeVue (dialog dinamiche, conferme, toast)
          { "primevue/usedialog": ["useDialog"] },
          { "primevue/useconfirm": ["useConfirm"] },
          { "primevue/usetoast": ["useToast"] },
        ],
        dirs: ["./src/layout/**", "./src/stores", "./src/services/**", "./src/utility", "./src/composable/**", "./src/themes", "./src/types", "./src/queries"], // Percorso dove sono definiti i tuoi store
        // Automatically generate types
        dts: true,
        // Auto import inside Vue template
        vueTemplate: true,
        eslintrc: {
          enabled: true, // Default `false`
          // provide path ending with `.mjs` or `.cjs` to generate the file with the respective format
          // filepath: "./.eslintrc-auto-import.json", // Default `./.eslintrc-auto-import.json`
          // globalsPropValue: true, // Default `true`, (true | false | 'readonly' | 'readable' | 'writable' | 'writeable')
        },
      }),
      Components({
        resolvers: [PrimeVueResolver()],
      }),
      visualizer({
        filename: "./temp/stats_" + now + ".html",
        open: true,
      }),
      VitePWA({
        registerType: "autoUpdate", // Assicura che il Service Worker venga aggiornato automaticamente
        injectRegister: "auto",
        includeAssets: ["favicon.ico", "apple-touch-icon.png", "favincon.svg"],
        manifest: {
          name: "DIS.EL. - RAPID",
          short_name: "RAPID",
          description: "DIS.EL. - RAPID",
          theme_color: "#ffffff",
          icons: [
            {
              src: "pwa-192x192.png",
              sizes: "192x192",
              type: "image/png",
            },
            {
              src: "pwa-512x512.png",
              sizes: "512x512",
              type: "image/png",
            },
          ],
        },
        workbox: {
          cleanupOutdatedCaches: true,
          runtimeCaching: [
            {
              urlPattern: /index\.html/,
              handler: "NetworkOnly", // serve sempre da rete
            },
            {
              urlPattern: /\/version\.json(?:\?.*)?$/,
              handler: "NetworkOnly", // usato per rilevare le nuove versioni
            },
            {
              urlPattern: /.*\.(?:js|css|html)/,
              handler: "StaleWhileRevalidate",
              options: {
                cacheName: `vite-assets-${now}`, // Nome dinamico della cache
                expiration: {
                  maxEntries: 100,
                  maxAgeSeconds: 24 * 60 * 60, // 1 giorno
                },
              },
            },
          ],
        },
      }),
    ],
    optimizeDeps: {
      include: [
        // Un'unica istanza di ApexCharts, altrimenti in dev si perde la registrazione dei tipi di grafico
        "vue3-apexcharts/core",
        "apexcharts/core",
        "apexcharts/bar",
        "apexcharts/line",
        "apexcharts/donut",
        "apexcharts/features/legend",
        "apexcharts/features/annotations",
      ],
    },
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    build: {
      outDir: "dist",
      sourcemap: false,
      rolldownOptions: {
        output: {
          codeSplitting: {
            // Ogni gruppo include anche le dipendenze dei propri moduli
            // (includeDependenciesRecursively), quindi le librerie di base devono
            // avere priority più alta di quelle che le importano.
            groups: [
              { name: "vendor_vue", test: /node_modules[\\/](vue|@vue)[\\/]/, priority: 50 },
              { name: "vendor_primevue", test: /node_modules[\\/](primevue|@primevue|@primeuix)[\\/]/, priority: 40 },
              { name: "vendor_intlify", test: /node_modules[\\/]@intlify[\\/]/, priority: 40 },
              { name: "vendor_lodash-es", test: /node_modules[\\/]lodash-es[\\/]/, priority: 40 },
              { name: "vendor_gsap", test: /node_modules[\\/]gsap[\\/]/, priority: 40 },
              { name: "vendor_apexcharts", test: /node_modules[\\/](vue3-)?apexcharts[\\/]/, priority: 30 },
              { name: "vendor_tiptap", test: /node_modules[\\/]@tiptap[\\/]/, priority: 30 },
              { name: "vendor_vuedraggable", test: /node_modules[\\/]vuedraggable[\\/]/, priority: 30 },
              { name: "vendor", test: /node_modules[\\/]/, priority: 0 },
            ],
          },
        },
      },
    },
    server: {
      port: 3000,
      // proxy: {
      //   "/api/v1": {
      //     target: env.VITE_APP_BASEURL_API,
      //     changeOrigin: true,
      //     rewrite: (path) => path.replace(/^\/api\/v1/, ""),
      //   },
      // },
    },
  };
});
