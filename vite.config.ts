import path from 'node:path'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tailwindcss from '@tailwindcss/vite'
import { tanstackRouter } from '@tanstack/router-plugin/vite'

import { tableauDevProxy } from './src/features/tableau/dev-proxy'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 与运行时读同一份 .env。Tableau 反代的缺省值在 features/tableau/dev-proxy.ts。
  const env = loadEnv(mode, process.cwd(), 'VITE_')

  /**
   * 同源反代：开发（server）与预览（preview）共用同一套。
   *
   * - `/api` → 身份后端（server/）。必须同源，HttpOnly Cookie 才能正常下发与回传；
   * - Tableau REST 不支持 CORS，开发时同样走反代。
   *
   * ⚠️ preview 也必须有：`check:*.mjs` 用 `vite preview` 跑真实构建产物，
   * 少了这段，登录与所有依赖登录的页面用例会集体失败（表现成「页面是空的」）。
   */
  const proxy = {
    '/api': {
      target: process.env.API_PROXY_TARGET ?? 'http://127.0.0.1:3001',
      changeOrigin: false,
    },
    ...tableauDevProxy(env),
  }

  return {
    plugins: [
      // autoCodeSplitting：路由级代码分割（**路由文件不用改**）——
      // 插件把每个路由的 component 拆成独立 chunk，首屏只加载当前路由需要的代码。
      // 实测：入口 chunk 从 1.14MB 降到 ~0.5MB（详见 CHANGELOG）。
      tanstackRouter({ autoCodeSplitting: true }),
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    build: {
      /**
       * 输出构建清单（dist/.vite/manifest.json）：check:bundle 用它区分
       * 「首屏必须加载的 JS」与「路由懒加载的 JS」；没有 manifest 时只靠总体积
       * 无法证明代码分割真的生效。
       */
      manifest: true,
    },
    server: {
      // 固定端口 5174：同机常跑多个 Vite 项目，5173 已被占用时默认会静默换端口，
      // 结果"以为在 5173、其实在 5175"。显式固定在 5174 并只监听 IPv4 环回
      // （默认只监听 localhost 的 IPv6 ::1 时，127.0.0.1 直连会不通）。
      host: '127.0.0.1',
      port: 5174,
      proxy,
    },
    preview: {
      host: '127.0.0.1',
      proxy,
    },
  }
})
