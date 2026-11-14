import { useEffect, useMemo, useRef } from 'react'
import { useTheme } from 'next-themes'
import {
  CandlestickSeries,
  CrosshairMode,
  HistogramSeries,
  LineStyle,
  createChart,
  type CandlestickData,
  type HistogramData,
  type IChartApi,
  type ISeriesApi,
  type MouseEventParams,
  type Time,
} from 'lightweight-charts'

import type { StockBar } from '@/features/stock/lib/stock-api'

/**
 * 蜡烛图（K 线）—— lightweight-charts 5.x 的 React 封装。
 *
 * 为什么是它而不是 recharts / @tanstack/charts：
 *   - 只有 canvas 渲染能扛住「几千根 K 线 + 缩放平移」；前两者是 SVG / React 组件树，
 *     数据量一大就掉帧，而 K 线恰恰是「越看图越想看长」的图表。
 *   - candlestick 是它的原生图元（不是用柱状图模拟），成交量副图用第二个 pane 即可。
 *   - 命令式 API（createChart + setData），所以这里用 ref 管生命周期；
 *     数据驱动部分只有 `bars` 一个入口，页面不需要碰 canvas。
 *
 * 两个实现细节：
 *   - 主题切换（light/dark）要**重建**图表：canvas 里的颜色是创建时写死的，
 *     拿不到 CSS 变量；好在重建成本很低（几百根数据毫秒级）。
 *   - `onHoverDate` 走 ref 转发，避免父组件每次渲染都重订阅十字光标。
 */

/** 一套配色（A 股惯例：涨红跌绿，与页面表格一致） */
interface Palette {
  text: string
  grid: string
  border: string
  up: string
  down: string
  crosshair: string
}

const LIGHT: Palette = {
  text: '#71717a',
  grid: 'rgba(0, 0, 0, 0.06)',
  border: 'rgba(0, 0, 0, 0.12)',
  up: '#dc2626',
  down: '#059669',
  crosshair: '#a1a1aa',
}

const DARK: Palette = {
  text: '#a1a1aa',
  grid: 'rgba(255, 255, 255, 0.06)',
  border: 'rgba(255, 255, 255, 0.12)',
  up: '#f87171',
  down: '#34d399',
  crosshair: '#52525b',
}

export interface CandlestickChartProps {
  bars: StockBar[]
  /** 图表总高度（主图 + 成交量副图），px */
  height?: number
  /** 十字光标所在日期；移出图表时为 null */
  onHoverDate?: (date: string | null) => void
  /** 无障碍标签 */
  ariaLabel: string
}

export function CandlestickChart({
  bars,
  height = 520,
  onHoverDate,
  ariaLabel,
}: CandlestickChartProps) {
  const { resolvedTheme } = useTheme()
  const containerRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<IChartApi | null>(null)
  const candleRef = useRef<ISeriesApi<'Candlestick'> | null>(null)
  const volumeRef = useRef<ISeriesApi<'Histogram'> | null>(null)

  // 回调放 ref：父组件每次渲染都会传新函数，直接进 effect 依赖会反复重建图表
  const hoverRef = useRef(onHoverDate)
  // 在 effect 里同步而不是渲染期赋值：渲染期写 ref 会被 react-hooks 规则拦下，
  // 且并发渲染时「渲染了但没提交」的更新不该影响已有图表的事件回调
  useEffect(() => {
    hoverRef.current = onHoverDate
  }, [onHoverDate])

  const palette = useMemo(() => (resolvedTheme === 'dark' ? DARK : LIGHT), [resolvedTheme])

  // ① 创建图表（主题变化时重建）
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const chart = createChart(container, {
      // 跟随容器尺寸（内部用 ResizeObserver），页面只需要给容器定高
      autoSize: true,
      layout: {
        // 透明背景：让卡片自身的 bg 透出来，light/dark 都不用额外对色
        background: { color: 'transparent' },
        textColor: palette.text,
        fontFamily: 'inherit',
        fontSize: 11,
        // 关闭 TradingView 角标，保持界面干净（Apache-2.0 不要求 UI 署名）
        attributionLogo: false,
      },
      grid: {
        vertLines: { color: palette.grid },
        horzLines: { color: palette.grid },
      },
      rightPriceScale: { borderColor: palette.border },
      timeScale: { borderColor: palette.border, rightOffset: 3, minBarSpacing: 0.5 },
      crosshair: {
        mode: CrosshairMode.Normal,
        vertLine: {
          color: palette.crosshair,
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: palette.text,
        },
        horzLine: {
          color: palette.crosshair,
          width: 1,
          style: LineStyle.Dashed,
          labelBackgroundColor: palette.text,
        },
      },
    })

    const candles = chart.addSeries(CandlestickSeries, {
      upColor: palette.up,
      downColor: palette.down,
      borderUpColor: palette.up,
      borderDownColor: palette.down,
      wickUpColor: palette.up,
      wickDownColor: palette.down,
      priceLineVisible: false,
    })

    // 成交量放在第 2 个 pane（v5 的多面板），与主图共享时间轴、自动同步缩放
    const volume = chart.addSeries(
      HistogramSeries,
      {
        priceFormat: { type: 'volume' },
        priceLineVisible: false,
        lastValueVisible: false,
      },
      1,
    )
    chart.panes()[1]?.setHeight(110)

    const handleCrosshair = (param: MouseEventParams) => {
      hoverRef.current?.(param.time ? String(param.time) : null)
    }
    chart.subscribeCrosshairMove(handleCrosshair)

    chartRef.current = chart
    candleRef.current = candles
    volumeRef.current = volume

    return () => {
      chart.unsubscribeCrosshairMove(handleCrosshair)
      chartRef.current = null
      candleRef.current = null
      volumeRef.current = null
      chart.remove()
    }
  }, [palette])

  // ② 灌数据（bars 变化或图表重建后都要重灌）
  useEffect(() => {
    const chart = chartRef.current
    const candles = candleRef.current
    const volume = volumeRef.current
    if (!chart || !candles || !volume) return

    const candleData: CandlestickData<Time>[] = bars.map((bar) => ({
      time: bar.date as Time,
      open: bar.open,
      high: bar.high,
      low: bar.low,
      close: bar.close,
    }))

    const volumeData: HistogramData<Time>[] = bars.map((bar) => ({
      time: bar.date as Time,
      value: bar.volume,
      // 8 位 hex：在后缀补透明度，省去 rgba 转换
      color: bar.close >= bar.open ? `${palette.up}55` : `${palette.down}55`,
    }))

    candles.setData(candleData)
    volume.setData(volumeData)
    chart.timeScale().fitContent()
  }, [bars, palette])

  return (
    <div
      ref={containerRef}
      style={{ height }}
      className="w-full"
      role="img"
      aria-label={ariaLabel}
    />
  )
}
