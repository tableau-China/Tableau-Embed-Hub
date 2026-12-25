import { describe, expect, it } from 'vitest'

import {
  formatStar50Decimal,
  formatStar50Percent,
  formatStar50Price,
  formatStar50QuoteTime,
  formatStar50SignedPrice,
  formatStar50Wan,
  formatStar50Yi,
  parseStar50Constituent,
  summarizeStar50,
  type Star50Constituent,
} from './star50-api'

/** 造一家成份股；测试只关心几个字段时其余用克制的默认值 */
function makeRow(overrides: Partial<Star50Constituent> = {}): Star50Constituent {
  return {
    code: '688001',
    name: '测试股份',
    industry: '半导体',
    weight: 1,
    close: 10,
    change: 0,
    changePct: 0,
    open: 10,
    high: 10.2,
    low: 9.8,
    prevClose: 10,
    amplitudePct: 4,
    volume: 10_000,
    amount: 100_000_000,
    turnoverPct: 1,
    pe: 20,
    totalMarketCap: 10_000_000_000,
    lastTradeDate: '2026-12-18',
    quoteTime: 1_797_581_521,
    ...overrides,
  }
}

describe('parseStar50Constituent', () => {
  it('解析成份股报表 + quoteColumns 合并后的行', () => {
    const row = parseStar50Constituent({
      SECURITY_CODE: '688981',
      SECURITY_NAME_ABBR: '中芯国际',
      INDUSTRY: '半导体',
      WEIGHT: 8.68,
      MAXTRADEDATE: '2026-12-18 00:00:00',
      CLOSE_PRICE: 120.15,
      CHANGE_RATE: 0.7518797,
      f2: 120.15,
      f3: 0.75,
      f4: 0.9,
      f5: 308170,
      f6: 3720561129,
      f7: 2.05,
      f8: 1.54,
      f9: 105.49,
      f15: 122.04,
      f16: 119.59,
      f17: 120.44,
      f18: 119.25,
      f20: 1028784819074,
      f124: 1797581521,
    })

    expect(row).not.toBeNull()
    expect(row?.code).toBe('688981')
    expect(row?.name).toBe('中芯国际')
    expect(row?.lastTradeDate).toBe('2026-12-18')
    expect(row?.close).toBe(120.15)
    expect(row?.changePct).toBe(0.75)
    expect(row?.amplitudePct).toBe(2.05)
    expect(row?.volume).toBe(308170)
    expect(row?.amount).toBe(3720561129)
    expect(row?.quoteTime).toBe(1797581521)
  })

  it('行情字段缺失时回落到报表的 CLOSE_PRICE / CHANGE_RATE，并补算振幅', () => {
    const row = parseStar50Constituent({
      SECURITY_CODE: '688001',
      SECURITY_NAME_ABBR: '测试股份',
      INDUSTRY: '半导体',
      WEIGHT: 1.5,
      MAXTRADEDATE: '2026-12-18 00:00:00',
      CLOSE_PRICE: '12.34',
      CHANGE_RATE: '1.234',
      f15: 12.5,
      f16: 11.8,
      f18: 12.1,
    })

    expect(row?.close).toBe(12.34)
    expect(row?.changePct).toBe(1.234)
    expect(row?.amplitudePct).toBeCloseTo(((12.5 - 11.8) / 12.1) * 100, 6)
    expect(row?.open).toBeNull()
    expect(row?.pe).toBeNull()
  })

  it('把 "-" / 空串当缺失值，不把 0 误判成缺失', () => {
    const row = parseStar50Constituent({
      SECURITY_CODE: '688001',
      SECURITY_NAME_ABBR: '测试股份',
      INDUSTRY: '半导体',
      MAXTRADEDATE: '2026-12-18 00:00:00',
      WEIGHT: '-',
      f2: '-',
      f3: 0,
      f4: '--',
      f5: ' 0 ',
      f8: '',
      f9: '-',
    })

    expect(row?.weight).toBeNull()
    expect(row?.changePct).toBe(0)
    expect(row?.change).toBeNull()
    expect(row?.volume).toBe(0)
    expect(row?.turnoverPct).toBeNull()
    expect(row?.pe).toBeNull()
  })

  it('缺代码或结构非法时丢弃该行', () => {
    expect(parseStar50Constituent(null)).toBeNull()
    expect(parseStar50Constituent([])).toBeNull()
    expect(parseStar50Constituent({ SECURITY_NAME_ABBR: '无代码' })).toBeNull()
    expect(parseStar50Constituent({ SECURITY_CODE: '68898' })).toBeNull()
  })
})

describe('summarizeStar50', () => {
  const rows = [
    makeRow({ code: '688001', name: '甲', changePct: 3, weight: 1, amount: 200_000_000, volume: 30_000 }),
    makeRow({ code: '688002', name: '乙', changePct: -1, weight: 2, amount: 100_000_000, volume: 10_000 }),
    makeRow({ code: '688003', name: '丙', changePct: 0, weight: 1, amount: 50_000_000, volume: 5_000 }),
    makeRow({ code: '688004', name: '丁', changePct: null, weight: 1, amount: null, volume: null }),
  ]

  it('统计涨跌家数、成交合计与权重加权涨跌', () => {
    const summary = summarizeStar50(rows)

    expect(summary.count).toBe(4)
    expect(summary.up).toBe(1)
    expect(summary.down).toBe(1)
    expect(summary.flat).toBe(1)
    expect(summary.unknown).toBe(1)
    expect(summary.totalAmount).toBe(350_000_000)
    expect(summary.totalVolume).toBe(45_000)
    // (1*3 + 2*-1 + 1*0) / (1+2+1) = 0.25
    expect(summary.weightedChangePct).toBeCloseTo(0.25, 8)
  })

  it('领涨 / 领跌只取真正上涨 / 下跌的成份股', () => {
    const summary = summarizeStar50(rows)
    expect(summary.topGainer).toEqual({ code: '688001', name: '甲', changePct: 3 })
    expect(summary.topLoser).toEqual({ code: '688002', name: '乙', changePct: -1 })

    const allUp = summarizeStar50(rows.filter((row) => (row.changePct ?? 0) >= 0))
    expect(allUp.topLoser).toBeNull()
    expect(allUp.topGainer?.code).toBe('688001')
  })

  it('空列表给出零值而不是崩溃', () => {
    const summary = summarizeStar50([])
    expect(summary.count).toBe(0)
    expect(summary.totalAmount).toBe(0)
    expect(summary.weightedChangePct).toBeNull()
    expect(summary.topGainer).toBeNull()
  })
})

describe('展示工具', () => {
  it('价格 / 涨跌额 / 百分比的格式与空值占位', () => {
    expect(formatStar50Price(120.15)).toBe('120.15')
    expect(formatStar50Price(null)).toBe('—')
    expect(formatStar50SignedPrice(0.9)).toBe('+0.90')
    expect(formatStar50SignedPrice(-7.04)).toBe('-7.04')
    expect(formatStar50SignedPrice(0)).toBe('0.00')
    expect(formatStar50Percent(1.5)).toBe('1.50%')
    expect(formatStar50Percent(null)).toBe('—')
    expect(formatStar50Decimal(-874.68)).toBe('-874.68')
  })

  it('元→亿元、手→万手都带千分位', () => {
    expect(formatStar50Yi(85_297_807_340.6)).toBe('852.98')
    expect(formatStar50Yi(102_878_481_9074)).toBe('10,287.85')
    expect(formatStar50Yi(null)).toBe('—')
    expect(formatStar50Wan(11_120_650)).toBe('1,112.07')
    expect(formatStar50Wan(null)).toBe('—')
  })

  it('行情时间按北京时间格式化', () => {
    expect(formatStar50QuoteTime(1_797_581_521)).toBe('2026-12-18 16:12')
    expect(formatStar50QuoteTime(null)).toBeNull()
    expect(formatStar50QuoteTime(0)).toBeNull()
  })
})
