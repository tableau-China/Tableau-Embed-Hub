import { describe, expect, it } from 'vitest'

import {
  buildStockWindow,
  formatStockPercent,
  normalizeStockCode,
  parseStockName,
  stockDigits,
  stockMarketOf,
  stockTrendClass,
  summarizeStockWindow,
  withDailyMetrics,
  type StockBar,
} from './stock-api'

/** 测试用日期加法（与实现同口径：UTC） */
function shift(isoDate: string, days: number): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

/** 造 count 个连续日历日的日线，收盘价从 1000 递增 */
function makeBars(count: number, start = '2026-07-01'): StockBar[] {
  return Array.from({ length: count }, (_, index) => {
    const close = 1000 + index
    return {
      date: shift(start, index),
      open: close - 1,
      close,
      high: close + 2,
      low: close - 3,
      volume: 1000 + index,
    }
  })
}

describe('normalizeStockCode', () => {
  it('给纯 6 位代码补市场前缀', () => {
    expect(normalizeStockCode('600519')).toBe('sh600519')
    expect(normalizeStockCode('000858')).toBe('sz000858')
    expect(normalizeStockCode('300750')).toBe('sz300750')
    expect(normalizeStockCode('510300')).toBe('sh510300')
    expect(normalizeStockCode('830799')).toBe('bj830799')
  })

  it('保留显式前缀并统一小写', () => {
    expect(normalizeStockCode('sh600519')).toBe('sh600519')
    expect(normalizeStockCode('SH600519')).toBe('sh600519')
    expect(normalizeStockCode(' 600519 ')).toBe('sh600519')
    expect(normalizeStockCode('sz 000858')).toBe('sz000858')
  })

  it('拒绝非 A 股与非法输入', () => {
    expect(normalizeStockCode('hk00700')).toBeNull()
    expect(normalizeStockCode('usAAPL')).toBeNull()
    expect(normalizeStockCode('60051')).toBeNull()
    expect(normalizeStockCode('6005199')).toBeNull()
    expect(normalizeStockCode('')).toBeNull()
    expect(normalizeStockCode('茅台')).toBeNull()
  })

  it('stockMarketOf / stockDigits 拆解归一化代码', () => {
    expect(stockMarketOf('sh600519')).toBe('sh')
    expect(stockDigits('sh600519')).toBe('600519')
  })
})

describe('parseStockName', () => {
  it('取快照里的名称，并去掉腾讯用于对齐的空格', () => {
    expect(parseStockName({ qt: { sh600519: ['1', '贵州茅台'] } }, 'sh600519')).toBe('贵州茅台')
    expect(parseStockName({ qt: { sz000858: ['1', '五 粮 液'] } }, 'sz000858')).toBe('五粮液')
  })

  it('缺失或异常结构返回 undefined，交给页面回落显示代码', () => {
    expect(parseStockName({}, 'sh600519')).toBeUndefined()
    expect(parseStockName({ qt: 'not-an-object' }, 'sh600519')).toBeUndefined()
    expect(parseStockName({ qt: { sh600519: [] } }, 'sh600519')).toBeUndefined()
    expect(parseStockName({ qt: { sh600519: ['1', '   '] } }, 'sh600519')).toBeUndefined()
  })
})

describe('withDailyMetrics', () => {
  it('首日没有基准，其余按前收计算涨跌幅与振幅', () => {
    const days = withDailyMetrics(makeBars(3))

    expect(days[0].changePct).toBeNull()
    expect(days[0].amplitudePct).toBeNull()

    // 第二天：close 1001 vs 前收 1000 → +0.1%；high-low = 1003-998 = 5 → 振幅 0.5%
    expect(days[1].changePct).toBeCloseTo(0.1, 6)
    expect(days[1].amplitudePct).toBeCloseTo(0.5, 6)
  })
})

describe('buildStockWindow', () => {
  const bars = makeBars(100) // 2026-07-01 ~ 2026-10-08

  it('按自然日截取窗口，并保留窗口前一交易日作为基准', () => {
    const window = buildStockWindow(bars)

    expect(window.endDate).toBe('2026-10-08')
    expect(window.startDate).toBe('2026-07-11')
    expect(window.rows).toHaveLength(90)
    expect(window.base?.date).toBe('2026-07-10')
    expect(window.base?.close).toBe(1009)
  })

  it('窗口首行的涨跌幅用窗口外的前一日算，不会丢基准', () => {
    const window = buildStockWindow(bars)
    // 07-11 收 1010，07-10 收 1009
    expect(window.rows[0].changePct).toBeCloseTo((1010 / 1009 - 1) * 100, 6)
  })

  it('空序列返回空窗口而不是抛错', () => {
    const window = buildStockWindow([])
    expect(window.rows).toHaveLength(0)
    expect(window.base).toBeNull()
  })
})

describe('summarizeStockWindow', () => {
  const window = buildStockWindow(makeBars(100))

  it('区间涨跌以窗口前一日收盘为基准', () => {
    const summary = summarizeStockWindow(window)
    // 末行收 1099，基准 1009
    expect(summary?.changePct).toBeCloseTo((1099 / 1009 - 1) * 100, 6)
  })

  it('统计高低点、涨跌天数与成交量合计', () => {
    const summary = summarizeStockWindow(window)

    expect(summary?.days).toBe(90)
    expect(summary?.high).toBe(1099 + 2)
    expect(summary?.low).toBe(1010 - 3)
    expect(summary?.highDate).toBe('2026-10-08')
    expect(summary?.lowDate).toBe('2026-07-11')
    // 收盘价单调递增：除窗口首行（相对窗口外基准）外全部上涨
    expect(summary?.upDays).toBe(90)
    expect(summary?.downDays).toBe(0)
    expect(summary?.totalVolume).toBe(
      Array.from({ length: 90 }, (_, i) => 1010 + i).reduce((a, b) => a + b, 0),
    )
    // 收盘价每日 +1，基数越涨涨跌幅越小：最早一天涨幅最大、最后一天最小
    expect(summary?.best?.date).toBe('2026-07-11')
    expect(summary?.worst?.date).toBe('2026-10-08')
    expect(summary?.worst?.changePct).toBeCloseTo((1 / 1098) * 100, 6)
  })

  it('空窗口返回 null', () => {
    expect(summarizeStockWindow(buildStockWindow([]))).toBeNull()
  })
})

describe('展示工具', () => {
  it('百分比带符号，空值给占位符', () => {
    expect(formatStockPercent(1.234)).toBe('+1.23%')
    expect(formatStockPercent(-0.5)).toBe('-0.50%')
    expect(formatStockPercent(0)).toBe('0.00%')
    expect(formatStockPercent(null)).toBe('—')
  })

  it('A 股涨红跌绿、平盘走中性色', () => {
    expect(stockTrendClass(1)).toContain('text-red-600')
    expect(stockTrendClass(-1)).toContain('text-emerald-600')
    expect(stockTrendClass(0)).toBe('text-muted-foreground')
    expect(stockTrendClass(null)).toBe('text-muted-foreground')
  })
})
