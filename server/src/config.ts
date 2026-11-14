/** 服务端配置：本地默认值即可跑通，部署时用环境变量覆盖。 */
export const config = {
  host: process.env.HOST ?? '127.0.0.1',
  port: Number(process.env.PORT ?? 3001),
  databaseUrl:
    process.env.DATABASE_URL ?? 'postgres://apple@127.0.0.1:5432/jst_dw',
  /** 演示阶段所有账号共用这把口令；接真实口令后删除 */
  demoPassword: process.env.DEMO_PASSWORD ?? 'password',
  sessionCookieName: 'teh_sid',
  sessionTtlMs: 7 * 24 * 60 * 60 * 1000,
  cookieSecure: process.env.NODE_ENV === 'production',
  /** 开发期前端地址（仅日志/未来 Origin 校验用） */
  webOrigin: process.env.WEB_ORIGIN ?? 'http://127.0.0.1:5174',
} as const
