/**
 * 浏览器侧的 API 客户端。
 *
 * 默认 `VITE_API_MODE=mock`：请求会被 `src/lib/mock-api.ts` 在浏览器内接管，数据存 localStorage，
 * 无需 PostgreSQL/后端。设为 `VITE_API_MODE=http` 时，请求带 `credentials: 'include'` 走真实后端
 * （会话为服务端 HttpOnly Cookie，前端不读、不存 token）。开发期由 Vite 把 `/api` 代理到 127.0.0.1:3001。
 */
export class ApiRequestError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiRequestError'
    this.status = status
    this.code = code
  }
}

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'
  body?: unknown
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {}
  let body: string | undefined

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json'
    body = JSON.stringify(options.body)
  }

  const response = await fetch(path, {
    method: options.method ?? 'GET',
    headers,
    body,
    credentials: 'include',
  })

  const text = await response.text()
  let payload: unknown
  if (text !== '') {
    try {
      payload = JSON.parse(text)
    } catch {
      payload = undefined
    }
  }

  if (!response.ok) {
    const error = (payload as { error?: { code?: string; message?: string } } | undefined)
      ?.error
    throw new ApiRequestError(
      response.status,
      error?.code ?? 'request_failed',
      error?.message ?? `请求失败（HTTP ${response.status}）`,
    )
  }

  return payload as T
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
}
