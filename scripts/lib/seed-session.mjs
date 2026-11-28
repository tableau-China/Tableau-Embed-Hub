import { setTimeout as delay } from 'node:timers/promises'

/**
 * 浏览器用例在打开受保护页之前，先在本标签写入演示会话（admin，id = 1）。
 * 应用现在会把没有会话的访问送到 /login；这些脚本测的是登录之后的页面。
 */
export async function loginAs(cdp, username = 'admin', password = 'password') {
  // v0.16 起会话由后端下发（HttpOnly Cookie），不再有前端 sessionStorage 演示会话。
  // 同源 fetch 即可换 Cookie，不依赖当前停在哪个页面 —— 比驱动登录表单稳
  // （不受 i18n 文案 / 字段顺序变化影响）。
  const body = JSON.stringify({ username, password })
  const status = await cdp.evaluate(`fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: ${JSON.stringify(body)},
    credentials: 'same-origin',
  }).then((r) => r.status)`)

  if (Number(status) !== 200) {
    throw new Error(
      `以「${username}」登录失败：POST /api/auth/login 返回 ${status}。` +
        '请确认前端已加载浏览器 Mock API（VITE_API_MODE 默认 mock），或真实后端已启动（examples/server）。',
    )
  }
}

export async function seedDemoSession(cdp, base) {
  await cdp.send('Page.navigate', { url: `${base}/login` })
  const deadline = Date.now() + 20000
  while (Date.now() < deadline) {
    const ready = await cdp.evaluate(
      'document.querySelector("[data-login-page]") ? 1 : 0',
    )
    if (Number(ready) === 1) break
    await delay(100)
  }
  await loginAs(cdp)
}

/**
 * 每个用例前的「干净状态」重置：清空 localStorage 后，**把界面语言固定回 en-US**。
 *
 * ⚠️ v0.16 起身份与会话在后端（HttpOnly Cookie），**清 localStorage 不会把身份重置成 admin**。
 * 用例若要「回到种子身份」，必须在调用本函数后再 `loginAs(cdp)`，否则会拿着上一个用例
 * 切换到的用户继续断言（曾导致 check:permissions 6 条用例连锁失败）。
 *
 * 为什么需要固定语言：底座默认语言是简体中文（面向国内项目），但这些 check 脚本的断言
 * 文案是按 en-US 词典写的（脚本读取 `src/i18n/locales/en-US/common.json`）。它们验证的是
 * **行为**（筛选后行数、按钮可用性、落盘状态），与用什么语言显示无关 —— 因此显式把语言钉在
 * en-US，让断言与「产品默认中文」两个诉求互不影响。若不清除，`localStorage.clear()` 会把
 * language 一并抹掉，页面回落到 zh-CN，断言就会拿中文去比英文而假红。
 */
export async function resetStorage(cdp) {
  await cdp.evaluate(
    `localStorage.clear(); localStorage.setItem('language', 'en-US')`,
  )
}
