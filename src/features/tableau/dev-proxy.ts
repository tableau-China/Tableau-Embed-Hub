import type { ProxyOptions } from 'vite'

const DEFAULT_SERVER_URL = 'https://10ax.online.tableau.com'
const DEFAULT_API_BASE = '/tableau-proxy'

/**
 * 开发服务器上的 Tableau REST 反代。
 * 只给 `vite.config.ts` 用，不要从页面里 import（否则会把 Vite 的类型拉进浏览器包）。
 *
 * 删掉 Tableau 功能时，把 vite.config.ts 里对这个函数的调用一起删掉。
 */
export function tableauDevProxy(env: Record<string, string>): Record<string, ProxyOptions> {
  const serverUrl = env.VITE_TABLEAU_SERVER_URL?.trim() || DEFAULT_SERVER_URL
  const apiBase = env.VITE_TABLEAU_API_BASE?.trim() || DEFAULT_API_BASE
  return {
    [apiBase]: {
      target: serverUrl,
      changeOrigin: true,
      rewrite: (p) => p.replace(apiBase, ''),
    },
  }
}
