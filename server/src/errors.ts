/** 带 HTTP 状态码与稳定错误码的业务错误；由 Fastify 统一序列化成 { error: { code, message } }。 */
export class ApiError extends Error {
  readonly statusCode: number
  readonly code: string

  constructor(statusCode: number, code: string, message: string) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.code = code
  }
}

export function badRequest(code: string, message: string): ApiError {
  return new ApiError(400, code, message)
}

export function unauthorized(message = '请先登录'): ApiError {
  return new ApiError(401, 'unauthenticated', message)
}

export function forbidden(message = '没有权限执行该操作'): ApiError {
  return new ApiError(403, 'forbidden', message)
}

export function notFound(message = '资源不存在'): ApiError {
  return new ApiError(404, 'not_found', message)
}

export function conflict(code: string, message: string): ApiError {
  return new ApiError(409, code, message)
}
