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
