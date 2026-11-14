/**
 * A 股日线行情数据层（腾讯公开行情接口）
 *
 * 接口：`https://web.ifzq.gtimg.cn/appstock/app/fqkline/get?param={code},day,,,{n},qfq`
 *   - `param` 逗号分隔：代码,周期,起始日,结束日,条数,复权方式；中间两段留空即取最近 n 条
 *   - 响应是 UTF-8 JSON（同域的 `qt.gtimg.cn` 快照端点才是 GBK 文本，别混用）
 *   - 复权方式决定字段名：`qfq` → `data[code].qfqday`，不复权 → `data[code].day`
 *   - **每个元素是 `[date, open, close, high, low, volume]`，开收高低（不是 OHLC）**，
 *     按 OHLC 解析会产出「最高价低于开盘价」的脏数据。恒等式：high ≥ max(open, close)、low ≤ min(open, close)
 *   - A 股 `volume` 单位是**手**（1 手 = 100 股）；港美股走 `day` 且单位是股，本模块不支持
 *
 * 浏览器直连：该端点带 `access-control-allow-origin: *`，无需 dev proxy。
 */

/** 窗口长度（自然日）。90 个自然日 ≈ 60 个交易日，与需求「过去 90 天」一致。 */
export const STOCK_WINDOW_DAYS = 90

/** 默认标的：贵州茅台 */
export const DEFAULT_STOCK_CODE = 'sh600519'

/** 一次多取一些，窗口过滤后仍有富余（300 根 ≈ 14 个月） */
const FETCH_COUNT = 300

const API_BASE = 'https://web.ifzq.gtimg.cn/appstock/app/fqkline/get'

export type StockMarket = 'sh' | 'sz' | 'bj'

/** 一根日线（原始值） */
export interface StockBar {
  /** YYYY-MM-DD */
  date: string
  open: number
  close: number
  high: number
  low: number
  /** 成交量，单位：手 */
  volume: number
}

/** 附带日间指标的一天 */
export interface StockDay extends StockBar {
  /** 相对前一交易日收盘的涨跌幅（%）；序列首日为 null */
  changePct: number | null
  /** 振幅（%）= (最高 - 最低) / 前收 */
  amplitudePct: number | null
}

/** 截取后的展示窗口 */
export interface StockWindow {
  rows: StockDay[]
  /** 窗口前一交易日（作为「区间涨跌」的基准）；无数据时为 null */
  base: StockDay | null
  startDate: string
  endDate: string
}

/** 区间统计 */
export interface StockSummary {
  days: number
  /** 相对窗口前一日收盘的区间涨跌幅（%） */
  changePct: number | null
  high: number
  highDate: string
  low: number
  lowDate: string
  upDays: number
  downDays: number
  /** 区间成交量合计（手） */
  totalVolume: number
  avgVolume: number
  best: { date: string; changePct: number } | null
  worst: { date: string; changePct: number } | null
  last: StockDay
}

export type StockApiErrorKind = 'network' | 'http' | 'parse' | 'empty'

/** 带分类的接口错误：页面按 kind 选文案，不用解析 message 字符串 */
export class StockApiError extends Error {
  readonly kind: StockApiErrorKind

  constructor(kind: StockApiErrorKind, message: string) {
    super(message)
    this.name = 'StockApiError'
    this.kind = kind
  }
}

/* ============================== 代码归一化 ============================== */

const A_SHARE_RE = /^(?:(sh|sz|bj))?(\d{6})$/

/**
 * 把用户输入归一化成腾讯的代码格式（`sh600519`）；不是 A 股代码时返回 null。
 *
 * 只接受 A 股：港美股在 K 线接口里走另一套字段（`day` + 成交量单位为股），
 * 混进来会让「前复权 / 成交量单位」两个口径同时失真，不如明确拒绝。
 */
export function normalizeStockCode(raw: string): string | null {
  const normalized = raw.trim().toLowerCase().replace(/\s+/g, '')
  if (!normalized) return null

  const matched = A_SHARE_RE.exec(normalized)
  if (!matched) return null

  const [, explicitMarket, digits] = matched
  if (explicitMarket) return `${explicitMarket}${digits}`

  const head = digits.charAt(0)
  if (head === '6' || head === '5' || head === '9') return `sh${digits}`
  if (head === '0' || head === '2' || head === '3') return `sz${digits}`
  if (head === '4' || head === '8') return `bj${digits}`
  return null
}

/** 从归一化代码里取市场前缀（`sh600519` → `sh`） */
export function stockMarketOf(code: string): StockMarket {
  return code.slice(0, 2) as StockMarket
}

/** 纯 6 位代码，用于标题与展示 */
export function stockDigits(code: string): string {
  return code.slice(2)
}

/* ============================== 日期工具 ============================== */

/** YYYY-MM-DD 加减天数（按 UTC 计算，避免本地时区把日期挪一天） */
function shiftDate(isoDate: string, days: number): string {
  const [year, month, day] = isoDate.split('-').map(Number)
  const base = new Date(Date.UTC(year, month - 1, day))
  base.setUTCDate(base.getUTCDate() + days)
  return base.toISOString().slice(0, 10)
}

/* ============================== 抓取 ============================== */

interface KlineNode {
  qfqday?: unknown
  day?: unknown
  /** 同一响应里附带的实时快照（数组，[1] 是证券名称） */
  qt?: unknown
}

/** 从响应附带的快照里取证券名称（取不到时返回 undefined，页面回落显示代码） */
export function parseStockName(node: KlineNode, code: string): string | undefined {
  if (!node.qt || typeof node.qt !== 'object') return undefined
  const entry = (node.qt as Record<string, unknown>)[code]
  if (!Array.isArray(entry)) return undefined
  const name = entry[1]
  if (typeof name !== 'string') return undefined
  // 接口会用空格做两字对齐（「五 粮 液」），展示前统一去掉（A 股名称本身不含空格）
  const cleaned = name.replace(/\s+/g, '')
  return cleaned.length > 0 ? cleaned : undefined
}

/** 从一行原始数组解析出 StockBar；字段顺序见文件头注释 */
function parseBar(row: unknown): StockBar | null {
  if (!Array.isArray(row) || row.length < 6) return null
  const [date, open, close, high, low, volume] = row as [unknown, ...unknown[]]
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null

  const nums = [open, close, high, low, volume].map((v) => Number(v))
  if (nums.some((n) => !Number.isFinite(n))) return null

  const [o, c, h, l, v] = nums
  return { date, open: o, close: c, high: h, low: l, volume: v }
}

/** 单次请求的服务端上限：实测 count 超过约 640 会被静默截断（指定日期区间也一样） */
const MAX_BARS_PER_REQUEST = 640

interface KlinePayload {
  name?: string
  bars: StockBar[]
}

/** 发一次请求并解析。不做空数据判断 —— 交给调用方决定「空」是不是错误 */
async function requestKline(code: string, param: string): Promise<KlinePayload> {
  const url = `${API_BASE}?param=${param}`

  let response: Response
  try {
    response = await fetch(url, { headers: { Accept: 'application/json' } })
  } catch {
    throw new StockApiError('network', '行情接口请求失败（网络不可达）')
  }
  if (!response.ok) {
    throw new StockApiError('http', `行情接口返回 HTTP ${response.status}`)
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    throw new StockApiError('parse', '行情接口返回的不是合法 JSON')
  }

  const node = (payload as { data?: Record<string, KlineNode> } | null)?.data?.[code]
  if (!node || typeof node !== 'object' || Array.isArray(node)) {
    throw new StockApiError('parse', '行情响应里没有该代码的节点')
  }

  // qfq 请求在 A 股返回 qfqday；个别标的只给 day（不复权），一并兼容
  const rawRows = Array.isArray(node.qfqday)
    ? node.qfqday
    : Array.isArray(node.day)
      ? node.day
      : []

  const bars = rawRows
    .map(parseBar)
    .filter((bar): bar is StockBar => bar !== null)
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))

  return { name: parseStockName(node, code), bars }
}

/** 升序排序（同一天只保留一条，按日期去重交给调用方） */
function sortBars(bars: StockBar[]): StockBar[] {
  return [...bars].sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0))
}

/**
 * 拉取最近 `count` 根日线（前复权），按日期升序返回。
 *
 * 抛 `StockApiError`：`network`（断网/被拦截）、`http`（非 2xx）、`parse`（响应不是预期结构）、
 * `empty`（结构正常但没有日线，通常是代码不存在或已退市）。
 */
export async function fetchStockKline(
  rawCode: string,
  count: number = FETCH_COUNT,
): Promise<{ code: string; name?: string; bars: StockBar[] }> {
  const code = normalizeStockCode(rawCode)
  if (!code) throw new StockApiError('empty', `不是有效的 A 股代码：${rawCode}`)

  const limit = Math.min(Math.max(1, Math.floor(count)), MAX_BARS_PER_REQUEST)
  const { name, bars } = await requestKline(code, `${code},day,,,${limit},qfq`)
  if (bars.length === 0) {
    throw new StockApiError('empty', `没有查到 ${code} 的日线数据`)
  }
  return { code, name, bars }
}

/**
 * 拉取 `fromDate` 起的全部日线（前复权），用于图表的大数据量场景。
 *
 * 为什么分段：单次请求最多约 640 根（约 2.5 年），要看更长的历史必须带日期区间。
 * 这里按**自然年**切段并发请求，再按日期去重合并 —— 5 年 = 6 次请求 ≈ 1200 根。
 * 某一段失败不影响其它段（只有全部为空才报错），避免某年停牌导致整图空白。
 */
export async function fetchStockHistory(
  rawCode: string,
  fromDate: string,
): Promise<{ code: string; name?: string; bars: StockBar[] }> {
  const code = normalizeStockCode(rawCode)
  if (!code) throw new StockApiError('empty', `不是有效的 A 股代码：${rawCode}`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fromDate)) {
    throw new StockApiError('empty', `非法起始日期：${fromDate}`)
  }

  const startYear = Number(fromDate.slice(0, 4))
  const endYear = new Date().getUTCFullYear()
  if (startYear > endYear) {
    throw new StockApiError('empty', `起始日期晚于当前年份：${fromDate}`)
  }

  const years: number[] = []
  for (let year = startYear; year <= endYear; year += 1) years.push(year)

  const settled = await Promise.allSettled(
    years.map((year) =>
      requestKline(
        code,
        `${code},day,${year}-01-01,${year + 1}-01-01,${MAX_BARS_PER_REQUEST},qfq`,
      ),
    ),
  )

  let networkFailed = false
  let name: string | undefined
  const byDate = new Map<string, StockBar>()
  for (const item of settled) {
    if (item.status === 'rejected') {
      if (item.reason instanceof StockApiError && item.reason.kind === 'network') {
        networkFailed = true
      }
      continue
    }
    name ??= item.value.name
    for (const bar of item.value.bars) byDate.set(bar.date, bar)
  }

  const bars = sortBars([...byDate.values()]).filter((bar) => bar.date >= fromDate)
  if (bars.length === 0) {
    if (networkFailed) {
      throw new StockApiError('network', '行情接口请求失败（网络不可达）')
    }
    throw new StockApiError('empty', `没有查到 ${code} 的日线数据`)
  }
  return { code, name, bars }
}

/* ============================== 计算 ============================== */

/** 给完整序列逐日补上涨跌幅与振幅（首日为 null） */
export function withDailyMetrics(bars: StockBar[]): StockDay[] {
  return bars.map((bar, index) => {
    const prev = bars[index - 1]
    if (!prev || prev.close === 0) {
      return { ...bar, changePct: null, amplitudePct: null }
    }
    return {
      ...bar,
      changePct: ((bar.close - prev.close) / prev.close) * 100,
      amplitudePct: ((bar.high - bar.low) / prev.close) * 100,
    }
  })
}

/**
 * 截取「最近 N 个自然日」的窗口。
 *
 * 关键：指标先按**完整序列**算再切片 —— 否则窗口首日的涨跌幅会没有基准。
 * 返回的 `base` 是窗口前一日，页面的「区间涨跌」用它做基准（与表格首行涨跌幅同源）。
 */
export function buildStockWindow(
  bars: StockBar[],
  windowDays: number = STOCK_WINDOW_DAYS,
): StockWindow {
  if (bars.length === 0) {
    return { rows: [], base: null, startDate: '', endDate: '' }
  }

  const days = withDailyMetrics(bars)
  const endDate = days[days.length - 1].date
  const cutoff = shiftDate(endDate, -windowDays)

  const rows = days.filter((day) => day.date > cutoff)
  const firstIndex = days.indexOf(rows[0])
  const base = firstIndex > 0 ? days[firstIndex - 1] : null

  return {
    rows,
    base,
    startDate: rows[0].date,
    endDate: rows[rows.length - 1].date,
  }
}

/** 区间统计；依赖 `window.base` 计算区间涨跌 */
export function summarizeStockWindow(window: StockWindow): StockSummary | null {
  const { rows, base } = window
  if (rows.length === 0) return null

  let high = rows[0]
  let low = rows[0]
  let totalVolume = 0
  let upDays = 0
  let downDays = 0
  let best: StockSummary['best'] = null
  let worst: StockSummary['worst'] = null

  for (const row of rows) {
    if (row.high > high.high) high = row
    if (row.low < low.low) low = row
    totalVolume += row.volume
    if (row.changePct === null) continue
    if (row.changePct > 0) upDays += 1
    else if (row.changePct < 0) downDays += 1
    if (!best || row.changePct > best.changePct) {
      best = { date: row.date, changePct: row.changePct }
    }
    if (!worst || row.changePct < worst.changePct) {
      worst = { date: row.date, changePct: row.changePct }
    }
  }

  const last = rows[rows.length - 1]
  return {
    days: rows.length,
    changePct: base && base.close !== 0 ? ((last.close - base.close) / base.close) * 100 : null,
    high: high.high,
    highDate: high.date,
    low: low.low,
    lowDate: low.date,
    upDays,
    downDays,
    totalVolume,
    avgVolume: totalVolume / rows.length,
    best,
    worst,
    last,
  }
}

/* ============================== 展示 ============================== */

/** 千分位整数（成交量） */
export function formatStockNumber(value: number): string {
  return new Intl.NumberFormat('en-US').format(Math.round(value))
}

/** 价格：固定两位小数 */
export function formatStockPrice(value: number): string {
  return value.toFixed(2)
}

/** 带符号的百分比；null 显示占位符 */
export function formatStockPercent(value: number | null, placeholder = '—'): string {
  if (value === null || !Number.isFinite(value)) return placeholder
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}%`
}

/** A 股配色：涨红跌绿（不随主题反转，这是市场惯例） */
export function stockTrendClass(value: number | null | undefined): string {
  if (value === null || value === undefined || !Number.isFinite(value) || value === 0) {
    return 'text-muted-foreground'
  }
  return value > 0 ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'
}
