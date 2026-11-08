import { setTimeout as delay } from 'node:timers/promises'

/**
 * 浏览器用例在打开受保护页之前，先在本标签写入演示会话（admin，id = 1）。
 * 应用现在会把没有会话的访问送到 /login；这些脚本测的是登录之后的页面。
 */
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
  await cdp.evaluate(`sessionStorage.setItem('tableau-embed-hub:session', '1')`)
}

/**
 * 每个用例前的「干净状态」重置：清空 localStorage 后，**把界面语言固定回 en-US**。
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
