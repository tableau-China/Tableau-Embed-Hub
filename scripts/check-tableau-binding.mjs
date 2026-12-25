#!/usr/bin/env node
/**
 * check-tableau-binding.mjs — 用户 ↔ Tableau 用户绑定端到端校验
 * （pnpm build && node scripts/check-tableau-binding.mjs）
 *
 * 用本地静态服务器托管 dist/，并在同源 `/tableau-proxy` 上放一个可控的 Tableau REST 假站点：
 *   · `POST /auth/signin` 解出 JWT 的 `sub` 并记入审计日志；
 *   · `GET /sites/{id}/workbooks` 按 `sub` 返回不同工作簿（Alice 只看自己的那一张）；
 *   · `GET /sites/{id}/users` 返回站点用户列表供绑定弹窗下拉选择。
 *
 * 校验项：
 *   1. /users 新增 Tableau 用户列与绑定入口；未绑定时显示「未绑定」
 *   2. 以系统管理员给 alice.chen 手动绑定 alice@example.com，落库并显示在列表里
 *   3. 切到 alice.chen 登录后，Tableau signin 的 JWT `sub` = alice@example.com，
 *      工作簿列表只出现该用户有权限的内容（默认身份会看到另一张）
 *   4. 同一 Tableau 用户绑定到 bob.martin 被唯一约束拒绝
 *   5. 解除绑定后回退到默认嵌入用户，JWT `sub` 随之恢复
 *
 * 退出码：0 全部通过；1 存在失败。
 */
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { existsSync, mkdtempSync, rmSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

import { loginAs } from './lib/seed-session.mjs'

const PORT = 4330
const DEBUG_PORT = 9341
const BASE = `http://127.0.0.1:${PORT}`
const ROOT = fileURLToPath(new URL('..', import.meta.url))
const DIST = join(ROOT, 'dist')

const ALICE_SUB = 'alice@example.com'
const ALICE_WB = 'Alice Private Sales'
const COMMON_WB = 'Superstore'

const audit = { signins: [], workbookRequests: [] }
let defaultSub = ''

function decodeJwtSub(jwt) {
  const part = String(jwt ?? '').split('.')[1]
  if (!part) return undefined
  const json = Buffer.from(part.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8')
  return JSON.parse(json).sub
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
}

function sendJson(res, data, status = 200) {
  const body = JSON.stringify(data)
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(body),
  })
  res.end(body)
}

function tableauProxy(req, res, url) {
  const path = url.pathname.replace(/^\/tableau-proxy/, '')
  if (req.method === 'POST' && path.endsWith('/auth/signin')) {
    let raw = ''
    req.on('data', (chunk) => (raw += chunk))
    req.on('end', () => {
      const jwt = JSON.parse(raw || '{}')?.credentials?.jwt
      const sub = decodeJwtSub(jwt)
      audit.signins.push({ sub })
      sendJson(res, {
        credentials: {
          token: `fake-token:${sub}`,
          site: { id: 'site-1' },
          user: { id: `user:${sub}` },
        },
      })
    })
    return true
  }
  if (req.method === 'GET' && path.endsWith('/sites/site-1/users')) {
    sendJson(res, {
      users: {
        user: [
          { id: 'u1', name: defaultSub, fullName: 'Default Embed', siteRole: 'SiteAdministratorCreator' },
          { id: 'u2', name: ALICE_SUB, fullName: 'Alice Chen', siteRole: 'Viewer' },
          { id: 'u3', name: 'bob@example.com', fullName: 'Bob Martin', siteRole: 'Explorer' },
        ],
      },
    })
    return true
  }
  if (req.method === 'GET' && path.endsWith('/sites/site-1/workbooks')) {
    const sub = String(req.headers['x-tableau-auth'] ?? '').replace(/^fake-token:/, '')
    audit.workbookRequests.push({ sub })
    const names = sub === ALICE_SUB ? [ALICE_WB] : [COMMON_WB]
    sendJson(res, {
      workbooks: {
        workbook: names.map((name, index) => ({
          id: `wb-${index + 1}`,
          name,
          contentUrl: name,
          updatedAt: new Date().toISOString(),
          showTabs: 'false',
        })),
      },
    })
    return true
  }
  if (req.method === 'GET' && path.includes('/views?')) {
    sendJson(res, { views: { view: [] } })
    return true
  }
  if (req.method === 'GET' && path.includes('/previewImage')) {
    res.writeHead(404)
    res.end()
    return true
  }
  if (req.method === 'GET' && path.includes('/image?')) {
    res.writeHead(404)
    res.end()
    return true
  }
  sendJson(res, {})
  return true
}

async function startStaticServer() {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', BASE)
    if (url.pathname === '/__audit') {
      sendJson(res, audit)
      return
    }
    if (url.pathname.startsWith('/tableau-proxy')) {
      tableauProxy(req, res, url)
      return
    }
    const rel = url.pathname === '/' ? '/index.html' : url.pathname
    let file = join(DIST, rel)
    try {
      const content = await readFile(file)
      const ext = file.slice(file.lastIndexOf('.'))
      res.writeHead(200, { 'Content-Type': MIME[ext] ?? 'application/octet-stream' })
      res.end(content)
    } catch {
      // SPA 回退
      try {
        const html = await readFile(join(DIST, 'index.html'))
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' })
        res.end(html)
      } catch {
        res.writeHead(404)
        res.end('dist/ not found; run pnpm build first')
      }
    }
  })
  await new Promise((resolve) => server.listen(PORT, '127.0.0.1', resolve))
  return server
}

function resolveChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
  ].filter(Boolean)
  const found = candidates.find((p) => existsSync(p))
  if (!found) throw new Error('未找到 Chrome，请设置 CHROME_PATH')
  return found
}

function connectCDP(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl)
    const pending = new Map()
    let seq = 0
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(ev.data)
      if (msg.id && pending.has(msg.id)) {
        const { resolve: res, reject: rej } = pending.get(msg.id)
        pending.delete(msg.id)
        msg.error ? rej(new Error(JSON.stringify(msg.error))) : res(msg.result)
      }
    })
    ws.addEventListener('error', () => reject(new Error('CDP WebSocket 连接失败')))
    const send = (method, params = {}) =>
      new Promise((res, rej) => {
        const id = ++seq
        pending.set(id, { resolve: res, reject: rej })
        ws.send(JSON.stringify({ id, method, params }))
      })
    const evaluate = async (expression) => {
      const r = await send('Runtime.evaluate', {
        expression,
        returnByValue: true,
        awaitPromise: true,
      })
      if (r.exceptionDetails) {
        throw new Error(`页面执行异常：${r.exceptionDetails.exception?.description ?? r.exceptionDetails.text}`)
      }
      return r.result.value
    }
    ws.addEventListener('open', () => resolve({ send, evaluate, close: () => ws.close() }))
  })
}

async function waitFor(label, fn, { timeout = 15000, interval = 150 } = {}) {
  const deadline = Date.now() + timeout
  let lastErr = null
  while (Date.now() < deadline) {
    try {
      const v = await fn()
      if (v) return v
    } catch (err) {
      lastErr = err
    }
    await delay(interval)
  }
  throw new Error(`等待超时：${label}${lastErr ? `（${lastErr.message}）` : ''}`)
}

async function goto(page, path) {
  await page.send('Page.navigate', { url: `${BASE}${path}` })
  await waitFor(`${path} 加载`, async () => {
    return page.evaluate('document.body && document.body.innerText.length > 20')
  })
  await delay(500)
}

async function readOrg(page) {
  return page.evaluate(`fetch('/api/org', { credentials: 'same-origin' }).then((r) => r.json())`)
}

/** Radix Tabs 默认在 mousedown 时激活，纯 .click() 可能不切换 */
async function clickTab(page, label) {
  const ok = await page.evaluate(`(() => {
    const tabs = [...document.querySelectorAll('[data-slot="tabs-trigger"]')]
    const target = tabs.find((t) => t.textContent.includes(${JSON.stringify(label)}))
    if (!target) return false
    for (const type of ['pointerdown', 'mousedown', 'mouseup', 'click']) {
      target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true, button: 0 }))
    }
    return true
  })()`)
  if (!ok) throw new Error(`未找到 tab：${label}`)
  await delay(200)
}

async function main() {
  const failures = []
  const check = (label, ok, detail = '') => {
    console.log(`${ok ? '  ✅' : '  ❌'} ${label}${detail ? ` — ${detail}` : ''}`)
    if (!ok) failures.push(label)
  }

  const server = await startStaticServer()
  const profile = mkdtempSync(join(tmpdir(), 'teh-binding-'))
  const chrome = spawn(
    resolveChrome(),
    [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--disable-dev-shm-usage',
      `--remote-debugging-port=${DEBUG_PORT}`,
      `--user-data-dir=${profile}`,
      '--window-size=1440,900',
      'about:blank',
    ],
    { stdio: 'ignore' },
  )

  try {
    const target = await waitFor('CDP 目标', async () => {
      const res = await fetch(`http://127.0.0.1:${DEBUG_PORT}/json/list`)
      const list = await res.json()
      return list.find((item) => item.type === 'page')
    })
    const page = await connectCDP(target.webSocketDebuggerUrl)
    await page.send('Page.enable')
    await page.send('Runtime.enable')

    console.log('1) 管理员登录与绑定入口')
    await goto(page, '/login')
    await waitFor('登录页', async () => {
      if (await page.evaluate(`!!document.querySelector('[data-login-page]')`)) return true
      const info = await page.evaluate(`JSON.stringify([location.href, document.body.innerText.slice(0, 200)])`)
      console.log('   [diag]', info)
      return false
    }, { timeout: 8000 })
    await loginAs(page, 'admin')
    await goto(page, '/users')
    await waitFor('用户表格', () => page.evaluate(`!!document.querySelector('[data-user-row="alice.chen"]')`))
    check(
      '/users 有绑定入口与 Tableau 用户列',
      await page.evaluate(`!!document.querySelector('[data-user-bind-tableau="alice.chen"]') && document.body.innerText.includes('Tableau 用户')`),
    )
    check(
      '初始状态下 alice.chen 未绑定',
      await page.evaluate(`document.querySelector('[data-user-row="alice.chen"]').innerText.includes('未绑定')`),
    )

    console.log('2) 给 alice.chen 绑定 Tableau 用户')
    await page.evaluate(`document.querySelector('[data-user-bind-tableau="alice.chen"]').click()`)
    await waitFor('绑定弹窗', () => page.evaluate(`!!document.querySelector('[data-tableau-binding-dialog]')`))
    await delay(600)
    defaultSub = await page.evaluate(`document.querySelector('[data-tableau-binding-effective]').textContent.trim()`)
    check(
      '弹窗显示默认生效身份',
      Boolean(defaultSub),
      defaultSub,
    )
    await clickTab(page, '手动输入')
    await waitFor('手动输入框', () => page.evaluate(`!!document.querySelector('[data-tableau-binding-input]')`))
    await page.evaluate(`(() => {
      const input = document.querySelector('[data-tableau-binding-input]')
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      setter.call(input, ${JSON.stringify(ALICE_SUB)})
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })()`)
    await delay(200)
    await page.evaluate(`(() => {
      const footer = document.querySelector('[data-tableau-binding-dialog] [data-slot="dialog-footer"]')
      const buttons = [...footer.querySelectorAll('button')]
      buttons[buttons.length - 1].click()
    })()`)
    await waitFor('绑定落库', async () => {
      const org = await readOrg(page)
      return org.users.find((u) => u.username === 'alice.chen')?.tableauUsername === ALICE_SUB
    })
    check('alice.chen 绑定落库且列表显示', await page.evaluate(`document.querySelector('[data-user-row="alice.chen"]').innerText.includes(${JSON.stringify(ALICE_SUB)})`))

    console.log('3) 切换到 alice.chen：JWT sub 与可见工作簿均按绑定切换')
    audit.signins.length = 0
    audit.workbookRequests.length = 0
    await loginAs(page, 'alice.chen')
    await goto(page, '/t/acme_hq/workbooks?view=workbook')
    await waitFor('工作簿按 Alice 身份返回', async () => {
      return audit.workbookRequests.some((r) => r.sub === ALICE_SUB)
    })
    check('signin 的 JWT sub = 绑定值', audit.signins.some((s) => s.sub === ALICE_SUB), JSON.stringify(audit.signins))
    check(
      '只看到 Alice 有权限的工作簿',
      await page.evaluate(`(() => {
        const text = document.body.innerText
        return text.includes(${JSON.stringify(ALICE_WB)}) && !text.includes(${JSON.stringify(COMMON_WB)})
      })()`),
    )
    await goto(page, '/help')
    check(
      '/help 环境自检显示已绑定身份',
      await page.evaluate(`document.querySelector('[data-config-tableau-identity]')?.textContent.includes(${JSON.stringify(ALICE_SUB)}) && document.querySelector('[data-config-tableau-identity-source]')?.getAttribute('data-config-tableau-identity-source') === 'binding'`),
    )

    console.log('4) 唯一约束：同一 Tableau 用户不能重复绑定')
    await loginAs(page, 'admin')
    await goto(page, '/users')
    await waitFor('用户表格', () => page.evaluate(`!!document.querySelector('[data-user-bind-tableau="bob.martin"]')`))
    await page.evaluate(`document.querySelector('[data-user-bind-tableau="bob.martin"]').click()`)
    await waitFor('Bob 绑定弹窗', () => page.evaluate(`!!document.querySelector('[data-tableau-binding-dialog]')`))
    await clickTab(page, '手动输入')
    await waitFor('手动输入框', () => page.evaluate(`!!document.querySelector('[data-tableau-binding-input]')`))
    await page.evaluate(`(() => {
      const input = document.querySelector('[data-tableau-binding-input]')
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set
      setter.call(input, ${JSON.stringify(ALICE_SUB)})
      input.dispatchEvent(new Event('input', { bubbles: true }))
    })()`)
    await delay(200)
    const confirmDisabled = await page.evaluate(`(() => {
      const footer = document.querySelector('[data-tableau-binding-dialog] [data-slot="dialog-footer"]')
      return [...footer.querySelectorAll('button')].at(-1).disabled
    })()`)
    check('重复绑定被前端校验禁用保存', confirmDisabled === true)
    await page.evaluate(`(() => {
      const dialog = document.querySelector('[data-tableau-binding-dialog]')
      const buttons = [...dialog.querySelectorAll('[data-slot="dialog-footer"] button')]
      buttons[0].click()
    })()`)
    await delay(300)

    console.log('5) 解除绑定后回退默认身份')
    audit.signins.length = 0
    await page.evaluate(`document.querySelector('[data-user-bind-tableau="alice.chen"]').click()`)
    await waitFor('Alice 绑定弹窗', () => page.evaluate(`!!document.querySelector('[data-tableau-binding-dialog]')`))
    await page.evaluate(`document.querySelector('[data-tableau-binding-clear]').click()`)
    await delay(150)
    await page.evaluate(`(() => {
      const footer = document.querySelector('[data-tableau-binding-dialog] [data-slot="dialog-footer"]')
      ;[...footer.querySelectorAll('button')].at(-1).click()
    })()`)
    await waitFor('解除绑定落库', async () => {
      const org = await readOrg(page)
      return !org.users.find((u) => u.username === 'alice.chen')?.tableauUsername
    })
    await loginAs(page, 'alice.chen')
    await goto(page, '/help')
    await waitFor('默认身份显示', async () => {
      return page.evaluate(`document.querySelector('[data-config-tableau-identity-source]')?.getAttribute('data-config-tableau-identity-source') === 'default'`)
    })
    await goto(page, '/t/acme_hq/workbooks?view=workbook')
    await waitFor('默认身份 signin', async () => audit.signins.some((s) => s.sub === defaultSub))
    check('解除绑定后 JWT sub 回退默认嵌入用户', audit.signins.some((s) => s.sub === defaultSub), JSON.stringify(audit.signins))
    check(
      '默认身份看到原有工作簿',
      await page.evaluate(`document.body.innerText.includes(${JSON.stringify(COMMON_WB)})`),
    )

    page.close()
  } finally {
    chrome.kill('SIGTERM')
    chrome.kill('SIGKILL')
    await new Promise((resolve) => server.close(resolve))
    rmSync(profile, { recursive: true, force: true })
  }

  if (failures.length > 0) {
    console.error(`\n[tableau-binding] FAILED：${failures.length} 项失败：${failures.join('、')}`)
    process.exit(1)
  }
  console.log('\n[tableau-binding] OK：全部通过')
}

main().catch((err) => {
  console.error('[tableau-binding] ERROR:', err)
  process.exit(1)
})
