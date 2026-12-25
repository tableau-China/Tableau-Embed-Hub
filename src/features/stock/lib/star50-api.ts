/**
 * 科创50（上证科创板50成份指数，000688）成份股收盘数据层
 *
 * 两个公开接口都允许浏览器直连（响应带 CORS），不需要走 dev proxy：
 *
 *   1. 成份股 + 行情快照 —— 东方财富数据中心 `RPT_INDEX_TS_COMPONENT`
 *      · `filter=(TYPE="4")` 就是科创50（东财指数成分页的 TypeMap：4 → 科创50）
 *      · 报表自带 `MAXTRADEDATE`（成份股最后一个交易日）、权重 `WEIGHT`、行业 `INDUSTRY`
 *      · `quoteColumns` 让服务端把行情字段并进每一行：
 *        f2 最新价 / f3 涨跌幅% / f4 涨跌额 / f5 成交量（手）/ f6 成交额（元）
 *        f7 振幅% / f8 换手率% / f9 市盈率（动）/ f15 最高 / f16 最低 / f17 今开
 *        f18 昨收 / f20 总市值（元）/ f124 行情更新时间（Unix 秒）
 *
 *   2. 指数日线 —— 腾讯公开 K 线接口 `web.ifzq.gtimg.cn`（sh000688，最近 30 个交易日）
 *      · 复用 stock-api 的 `fetchStockKline`：指数在接口里返回 `day`（不是 qfqday），
 *        字段为 [date, open, close, high, low, volume]，与 A 股日线同一套解析
 *      · 只用于头部摘要与 30 日走势图：它失败时个股列表仍然可用，
 *        所以 `fetchStar50Board` 用 allSettled 把它降级为 null。
 *
 * 数字口径：成交量沿用接口的「手」，成交额与市值沿用「元」；页面负责换算成
 * 万手 / 亿元（格式化函数只做展示，不改变原始值，排序仍按原始数值）。
 */

import { fetchStockKline, type StockBar } from './stock-api'

export const STAR50_INDEX_CODE = '000688'
/** 头部迷你走势图取的交易日数（也是指数日线接口的 lmt） */
export const STAR50_INDEX_HISTORY_DAYS = 30

const DATACENTER_URL = 'https://datacenter-web.eastmoney.com/api/data/v1/get'

const CONSTITUENT_COLUMNS = [
  'SECURITY_CODE',
  'SECURITY_NAME_ABBR',
  'CLOSE_PRICE',
  'CHANGE_RATE',
  'MAXTRADEDATE',
  'INDUSTRY',
  'WEIGHT',
].join(',')

const QUOTE_COLUMNS = [
  'f2',
  'f3',
  'f4',
  'f5',
  'f6',
  'f7',
  'f8',
  'f9',
  'f15',
  'f16',
  'f17',
  'f18',
  'f20',
  'f124',
].join(',')

export type Star50ApiErrorKind = 'network' | 'http' | 'parse' | 'empty'

/** 带分类的接口错误：页面按 kind 选文案，不去解析 message 字符串 */
export class Star50ApiError extends Error {
  readonly kind: Star50ApiErrorKind

  constructor(kind: Star50ApiErrorKind, message: string) {
    super(message)
    this.name = 'Star50ApiError'
    this.kind = kind
  }
}

/* ============================== 类型 ============================== */

/** 一家成份股的最近交易日收盘快照 */
export interface Star50Constituent {
  /** 6 位证券代码（688xxx / 689xxx），不带市场前缀 */
  code: string
  name: string
  /** 东财报表的行业字段（中证行业分类） */
  industry: string
  /** 指数权重（%） */
  weight: number | null
  close: number | null
  change: number | null
  changePct: number | null
  open: number | null
  high: number | null
  low: number | null
  prevClose: number | null
  amplitudePct: number | null
  /** 成交量（手） */
  volume: number | null
  /** 成交额（元） */
  amount: number | null
  turnoverPct: number | null
  /** 市盈率（动态） */
  pe: number | null
  /** 总市值（元） */
  totalMarketCap: number | null
  /** 该股的最后一个交易日；停牌股的日期可能早于全市场最近交易日 */
  lastTradeDate: string
  /** 行情更新时间（Unix 秒） */
  quoteTime: number | null
}

export interface Star50ConstituentsSnapshot {
  rows: Star50Constituent[]
  /** 所有成份股里最新的交易日（YYYY-MM-DD） */
  asOfDate: string
  /** 全部成份股里最新的行情更新时间（Unix 秒） */
  quoteTime: number | null
}

/** 指数日线（与个股日线同形；涨跌由相邻两根收盘价在展示层计算） */
export type Star50IndexBar = StockBar

export interface Star50Index {
  code: string
  name: string
  /** 升序的日线（最后一根是最近交易日） */
  bars: Star50IndexBar[]
}

export interface Star50Board extends Star50ConstituentsSnapshot {
  /** 指数日线：接口失败时为 null，页面退化为只显示成份股数据 */
  index: Star50Index | null
}

/* ============================== 基础解析 ============================== */

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null
}

function asString(value: unknown): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return ''
}

/** 接口里的数值有时是 number，有时是字符串或 "-"；统一成 number | null */
function toNullableNumber(value: unknown): number | null {
  if (typeof value === 'number') return Number.isFinite(value) ? value : null
  if (typeof value === 'string') {
    const trimmed = value.trim()
    if (trimmed === '' || trimmed === '-' || trimmed === '--') return null
    const parsed = Number(trimmed)
    return Number.isFinite(parsed) ? parsed : null
  }
  return null
}

/** "2026-12-18 00:00:00" → "2026-12-18"；格式不对返回 null */
function toIsoDate(value: unknown): string | null {
  const text = asString(value)
  const matched = /^(\d{4}-\d{2}-\d{2})/.exec(text)
  return matched ? matched[1] : null
}

/* ============================== 成份股 ============================== */

/** 解析成份股报表的一行；缺代码的行直接丢弃（返回 null） */
export function parseStar50Constituent(raw: unknown): Star50Constituent | null {
  const row = asRecord(raw)
  if (!row) return null

  const code = asString(row.SECURITY_CODE).trim()
  if (!/^\d{6}$/.test(code)) return null

  const prevClose = toNullableNumber(row.f18)
  const high = toNullableNumber(row.f15)
  const low = toNullableNumber(row.f16)
  const fallbackAmplitude =
    high !== null && low !== null && prevClose !== null && prevClose > 0
      ? ((high - low) / prevClose) * 100
      : null

  return {
    code,
    name: asString(row.SECURITY_NAME_ABBR).trim() || code,
    industry: asString(row.INDUSTRY).trim(),
    weight: toNullableNumber(row.WEIGHT),
    close: toNullableNumber(row.f2) ?? toNullableNumber(row.CLOSE_PRICE),
    change: toNullableNumber(row.f4),
    changePct: toNullableNumber(row.f3) ?? toNullableNumber(row.CHANGE_RATE),
    open: toNullableNumber(row.f17),
    high,
    low,
    prevClose,
    amplitudePct: toNullableNumber(row.f7) ?? fallbackAmplitude,
    volume: toNullableNumber(row.f5),
    amount: toNullableNumber(row.f6),
    turnoverPct: toNullableNumber(row.f8),
    pe: toNullableNumber(row.f9),
    totalMarketCap: toNullableNumber(row.f20),
    lastTradeDate: toIsoDate(row.MAXTRADEDATE) ?? '',
    quoteTime: toNullableNumber(row.f124),
  }
}

async function fetchJson(url: string, label: string): Promise<unknown> {
  let response: Response
  try {
    // 不使用浏览器 HTTP 缓存：页面每次打开都要拿数据源最新的一份
    response = await fetch(url, {
      headers: { Accept: 'application/json' },
      cache: 'no-store',
    })
  } catch {
    throw new Star50ApiError('network', `${label}接口请求失败（网络不可达）`)
  }
  if (!response.ok) {
    throw new Star50ApiError('http', `${label}接口返回 HTTP ${response.status}`)
  }
  try {
    return await response.json()
  } catch {
    throw new Star50ApiError('parse', `${label}接口返回的不是合法 JSON`)
  }
}

interface ConstituentPage {
  rows: unknown[]
  pages: number
  count: number
}

async function fetchConstituentPage(pageNumber: number): Promise<ConstituentPage> {
  const params = new URLSearchParams({
    reportName: 'RPT_INDEX_TS_COMPONENT',
    columns: CONSTITUENT_COLUMNS,
    quoteColumns: QUOTE_COLUMNS,
    filter: '(TYPE="4")',
    pageNumber: String(pageNumber),
    pageSize: '100',
    sortColumns: 'WEIGHT',
    sortTypes: '-1',
    source: 'WEB',
    client: 'WEB',
  })

  const payload = await fetchJson(`${DATACENTER_URL}?${params.toString()}`, '成份股')
  const root = asRecord(payload)
  const result = asRecord(root?.result)
  if (root?.success !== true || !result) {
    const message = asString(root?.message)
    throw new Star50ApiError('parse', `成份股接口返回失败${message ? `：${message}` : ''}`)
  }

  const rows = Array.isArray(result.data) ? result.data : []
  const pages = Math.max(1, Math.trunc(toNullableNumber(result.pages) ?? 1))
  const count = Math.max(0, Math.trunc(toNullableNumber(result.count) ?? rows.length))
  return { rows, pages, count }
}

/** 拉取全部科创50成份股 + 最新收盘快照（按权重降序） */
export async function fetchStar50Constituents(): Promise<Star50ConstituentsSnapshot> {
  const first = await fetchConstituentPage(1)
  const rawRows = [...first.rows]
  for (let page = 2; page <= first.pages; page += 1) {
    const next = await fetchConstituentPage(page)
    rawRows.push(...next.rows)
  }

  const rows = rawRows
    .map(parseStar50Constituent)
    .filter((row): row is Star50Constituent => row !== null)
  if (rows.length === 0) {
    throw new Star50ApiError('empty', '没有查到科创50成份股数据')
  }

  // 权重降序（缺权重的放最后），保证默认顺序与指数编制口径一致
  rows.sort((a, b) => (b.weight ?? -1) - (a.weight ?? -1) || a.code.localeCompare(b.code))

  let asOfDate = ''
  let quoteTime: number | null = null
  for (const row of rows) {
    if (row.lastTradeDate > asOfDate) asOfDate = row.lastTradeDate
    if (row.quoteTime !== null && (quoteTime === null || row.quoteTime > quoteTime)) {
      quoteTime = row.quoteTime
    }
  }
  if (!asOfDate) {
    throw new Star50ApiError('parse', '成份股接口没有返回交易日')
  }

  return { rows, asOfDate, quoteTime }
}

/* ============================== 指数日线 ============================== */

/** 拉取科创50指数最近 N 个交易日的日线（升序） */
export async function fetchStar50IndexHistory(
  days: number = STAR50_INDEX_HISTORY_DAYS,
): Promise<Star50Index> {
  const limit = Math.min(Math.max(1, Math.trunc(days)), 640)
  const result = await fetchStockKline(`sh${STAR50_INDEX_CODE}`, limit)
  return {
    code: STAR50_INDEX_CODE,
    name: result.name ?? '科创50',
    bars: result.bars,
  }
}

/**
 * 页面用的一次性拉取：成份股（必须成功）+ 指数日线（可选）。
 * 指数日线失败不连坐个股列表 —— 后者才是这一页的主体。
 */
export async function fetchStar50Board(): Promise<Star50Board> {
  const [constituents, index] = await Promise.allSettled([
    fetchStar50Constituents(),
    fetchStar50IndexHistory(),
  ])
  if (constituents.status === 'rejected') throw constituents.reason

  return {
    ...constituents.value,
    index: index.status === 'fulfilled' ? index.value : null,
  }
}

/* ============================== 汇总 ============================== */

export interface Star50Mover {
  code: string
  name: string
  changePct: number
}

export interface Star50Summary {
  count: number
  up: number
  down: number
  flat: number
  /** 无涨跌幅数据（停牌 / 缺字段）的家数 */
  unknown: number
  /** 合计成交额（元） */
  totalAmount: number
  /** 合计成交量（手） */
  totalVolume: number
  /** 成份股权重加权涨跌幅（%），近似指数表现；无权重时 null */
  weightedChangePct: number | null
  /** 涨幅最大且为正的成份股；没有上涨家数时 null */
  topGainer: Star50Mover | null
  /** 跌幅最大且为负的成份股；没有下跌家数时 null */
  topLoser: Star50Mover | null
}

export function summarizeStar50(rows: readonly Star50Constituent[]): Star50Summary {
  let up = 0
  let down = 0
  let flat = 0
  let unknown = 0
  let totalAmount = 0
  let totalVolume = 0
  let weightedSum = 0
  let weightSum = 0
  let topGainer: Star50Mover | null = null
  let topLoser: Star50Mover | null = null

  for (const row of rows) {
    const changePct = row.changePct
    if (changePct === null || !Number.isFinite(changePct)) {
      unknown += 1
    } else if (changePct > 0) {
      up += 1
      if (topGainer === null || changePct > topGainer.changePct) {
        topGainer = { code: row.code, name: row.name, changePct }
      }
    } else if (changePct < 0) {
      down += 1
      if (topLoser === null || changePct < topLoser.changePct) {
        topLoser = { code: row.code, name: row.name, changePct }
      }
    } else {
      flat += 1
    }

    if (row.weight !== null && changePct !== null && Number.isFinite(changePct)) {
      weightedSum += row.weight * changePct
      weightSum += row.weight
    }
    if (row.amount !== null) totalAmount += row.amount
    if (row.volume !== null) totalVolume += row.volume
  }

  return {
    count: rows.length,
    up,
    down,
    flat,
    unknown,
    totalAmount,
    totalVolume,
    weightedChangePct: weightSum > 0 ? weightedSum / weightSum : null,
    topGainer,
    topLoser,
  }
}

/* ============================== 展示工具 ============================== */

const EMPTY_VALUE = '—'
const decimalFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

/** 两位小数；空值显示占位符 */
export function formatStar50Decimal(value: number | null): string {
  return value === null || !Number.isFinite(value) ? EMPTY_VALUE : value.toFixed(2)
}

/** 价格：固定两位小数 */
export function formatStar50Price(value: number | null): string {
  return formatStar50Decimal(value)
}

/** 带符号的涨跌额：+1.20 / -0.35 */
export function formatStar50SignedPrice(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return EMPTY_VALUE
  return `${value > 0 ? '+' : ''}${value.toFixed(2)}`
}

/** 不带正号的百分比：换手率 / 振幅 / 权重 */
export function formatStar50Percent(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return EMPTY_VALUE
  return `${value.toFixed(2)}%`
}

/** 元 → 亿元（千分位 + 两位小数），页面在表头里写明单位 */
export function formatStar50Yi(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return EMPTY_VALUE
  return decimalFormatter.format(value / 1e8)
}

/** 手 → 万手（千分位 + 两位小数） */
export function formatStar50Wan(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return EMPTY_VALUE
  return decimalFormatter.format(value / 1e4)
}

/** Unix 秒 → 北京时间 "YYYY-MM-DD HH:mm"；无效值返回 null */
export function formatStar50QuoteTime(seconds: number | null): string | null {
  if (seconds === null || !Number.isFinite(seconds) || seconds <= 0) return null
  const date = new Date(seconds * 1000)
  if (Number.isNaN(date.getTime())) return null
  try {
    return new Intl.DateTimeFormat('sv-SE', {
      timeZone: 'Asia/Shanghai',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date)
  } catch {
    return null
  }
}
