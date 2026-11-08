import { useCallback, useMemo } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import type { ColumnFiltersState, PaginationState, SortingState } from '@tanstack/react-table'

/**
 * 把数据表的分页 / 排序 / 筛选状态挂到 **URL search params** 上。
 *
 * 目的：列表页的视图状态可分享、可刷新恢复、可前进后退 —— 与「换个页面回来还在原样」的
 * 直觉一致。状态源是 URL，本身无内部 state：任何一处 setXxx 都是 navigate 改 URL，
 * 再经 useSearch 回流，因此天然支持受控回放。
 *
 * ── URL 参数命名（全部是可选的窄串，缺省即默认值，URL 最干净）──
 *
 *   page       1-based 页码（缺省 1）
 *   size       每页条数（缺省 DEFAULT_PAGE_SIZE）
 *   sort       排序键，`<columnId>` 或 `<columnId>:desc`（缺省不排）
 *   filters    其它筛选项（关键词 / 下拉等），以 `名称` 直接作参数名（如 `q` / `status` / `team`）
 *
 * ── 两种筛选 API ──
 *
 *   1. columnFilters：绑定到 TanStack Table 的列筛选（服务端模式下由页面自行读 state 请求）；
 *   2. extraFilters：与具体列无关的业务筛选项（关键词、状态下拉……），DataTable 不消费，
 *      由页面读出来作为查询条件 —— 这正是 users 页面的用法。
 *
 * 两者都可以在 URL 里，互不冲突：它们共享同一批 search params 命名空间。
 *
 * ── 宽松解析 ──
 *
 * 路由的 validateSearch **建议**用 `looseTableSearch` 放宽解析（把 query string 里
 * 任意字符串原样收进 search 对象）。否则 TanStack Router 只保留 validateSearch 显式声明的键，
 * 我们还不知道将来会有哪些业务筛选键，收不进来。见下方 `looseTableSearch`。
 */

/** 每页条数候选档位（分页下拉；默认值必须在此列表内，否则 Select 无匹配项显示空白） */
export const PAGE_SIZE_OPTIONS = [10, 20, 25, 30, 40, 50] as const
export const DEFAULT_PAGE_SIZE = 10

/** 排序键序列化：`col` 或 `col:desc` */
type SortParam = string | undefined

/** URL search 对象的宽松形态：允许任意字符串键（业务筛选键不受限） */
export type LooseTableSearch = Record<string, string | undefined>

/**
 * 路由 validateSearch 的宽松解析器。用法：
 *
 * ```ts
 * export const Route = createFileRoute('/users')({
 *   validateSearch: looseTableSearch,
 *   component: UsersPage,
 * })
 * ```
 *
 * 把 query 里所有 string 值原样保留（数字/布尔等非串值丢弃，URL 参数本就是串）。
 * 这样 useTableUrlState 才能读到自己关心的键，而不会因为 validateSearch 没声明就被裁掉。
 */
export function looseTableSearch(search: Record<string, unknown>): LooseTableSearch {
  const out: LooseTableSearch = {}
  for (const [key, value] of Object.entries(search)) {
    if (typeof value === 'string') out[key] = value
  }
  return out
}

/* ============================== 序列化工具 ============================== */

function parseSort(raw: string | undefined): SortingState {
  if (!raw) return []
  const desc = raw.endsWith(':desc')
  const id = desc ? raw.slice(0, -':desc'.length) : raw
  if (!id) return []
  return [{ id, desc }]
}

function serializeSort(sorting: SortingState): SortParam {
  const first = sorting[0]
  if (!first) return undefined
  return first.desc ? `${first.id}:desc` : first.id
}

function parsePage(raw: string | undefined): number {
  const n = Number(raw)
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 0 // 0 = 用默认
}

function parseSize(raw: string | undefined): number {
  const n = Number(raw)
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : 0
}

/* ============================== 受控列筛选的序列化 ============================== */

/** 列筛选在 URL 里存成 `filter.<columnId>=<JSON>` 形式便于往返（值多为数组） */
const COLUMN_FILTER_PREFIX = 'filter.'

function parseColumnFilters(search: LooseTableSearch): ColumnFiltersState {
  const state: ColumnFiltersState = []
  for (const [key, value] of Object.entries(search)) {
    if (!key.startsWith(COLUMN_FILTER_PREFIX) || value === undefined) continue
    const columnId = key.slice(COLUMN_FILTER_PREFIX.length)
    if (!columnId) continue
    try {
      state.push({ id: columnId, value: JSON.parse(value) })
    } catch {
      // 非 JSON 一律当作原始字符串
      state.push({ id: columnId, value })
    }
  }
  return state
}

function serializeColumnFilters(cf: ColumnFiltersState): Record<string, string | undefined> {
  const out: Record<string, string | undefined> = {}
  for (const filter of cf) {
    out[`${COLUMN_FILTER_PREFIX}${filter.id}`] = JSON.stringify(filter.value)
  }
  return out
}

/* ============================== Hook ============================== */

export interface UseTableUrlStateOptions {
  /** 每页条数默认值（同时作为 URL 无 size 时的落点），默认 10 */
  defaultPageSize?: number
  /** 业务筛选键白名单：reset / 清理只动这些键，避免误删别的 URL 参数（如 team 上下文） */
  filterKeys?: readonly string[]
}

export interface UseTableUrlStateResult {
  /* 分页 */
  pagination: PaginationState
  setPagination: (updater: PaginationState | ((prev: PaginationState) => PaginationState)) => void
  /* 排序 */
  sorting: SortingState
  setSorting: (updater: SortingState | ((prev: SortingState) => SortingState)) => void
  /* 列筛选（挂到 TanStack Table 的 columnFilters） */
  columnFilters: ColumnFiltersState
  setColumnFilters: (
    updater: ColumnFiltersState | ((prev: ColumnFiltersState) => ColumnFiltersState),
  ) => void
  /* 业务筛选（关键词、下拉……） */
  extraFilters: Record<string, string>
  setExtraFilter: (key: string, value: string) => void
  /* 通用 */
  /** 重置到「未筛选、第一页、无排序」 */
  reset: () => void
  /** 实际生效的业务筛选个数（≠ 默认空串的项） */
  activeFilterCount: number
  isFiltered: boolean
}

/**
 * @param options 见 {@link UseTableUrlStateOptions}
 *
 * 返回的三个 `setXxx` 都接受**函数式 updater**（与 TanStack Table 的 onXxxChange 签名一致），
 * 因此可以原样喂给 `<DataTable onSortingChange={setSorting} ... />`。
 */
export function useTableUrlState(
  options: UseTableUrlStateOptions = {},
): UseTableUrlStateResult {
  const { defaultPageSize = DEFAULT_PAGE_SIZE, filterKeys } = options
  const navigate = useNavigate()
  const rawSearch = useSearch({ strict: false }) as LooseTableSearch

  /** 合并写入一批 search 变更（值 undefined / '' 表示删除该参数，保持 URL 干净） */
  const patchSearch = useCallback(
    (patch: Record<string, string | undefined>) => {
      void navigate({
        // @ts-expect-error - search 是宽松形态，AnyRouter 无法在编译期收窄成具体路由的 search
        search: (prev: LooseTableSearch) => {
          const next: LooseTableSearch = { ...prev }
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined || value === '') delete next[key]
            else next[key] = value
          }
          return next
        },
        replace: true,
      })
    },
    [navigate],
  )

  /* ------------------------------ 解析当前 state ------------------------------ */

  const pagination = useMemo<PaginationState>(
    () => ({
      pageIndex: Math.max(0, parsePage(rawSearch.page) - 1),
      pageSize: parseSize(rawSearch.size) || defaultPageSize,
    }),
    [rawSearch.page, rawSearch.size, defaultPageSize],
  )

  const sorting = useMemo<SortingState>(() => parseSort(rawSearch.sort), [rawSearch.sort])

  const columnFilters = useMemo<ColumnFiltersState>(
    () => parseColumnFilters(rawSearch),
    [rawSearch],
  )

  const extraFilters = useMemo<Record<string, string>>(() => {
    const out: Record<string, string> = {}
    const keys = filterKeys ?? []
    for (const key of keys) {
      const value = rawSearch[key]
      if (typeof value === 'string' && value !== '') out[key] = value
    }
    return out
  }, [rawSearch, filterKeys])

  /* ------------------------------ 写入器 ------------------------------ */

  const setPagination = useCallback(
    (updater: PaginationState | ((prev: PaginationState) => PaginationState)) => {
      const next = typeof updater === 'function' ? updater(pagination) : updater
      patchSearch({
        page: next.pageIndex <= 0 ? undefined : String(next.pageIndex + 1),
        size: next.pageSize === defaultPageSize ? undefined : String(next.pageSize),
      })
    },
    [pagination, patchSearch, defaultPageSize],
  )

  const setSorting = useCallback(
    (updater: SortingState | ((prev: SortingState) => SortingState)) => {
      const next = typeof updater === 'function' ? updater(sorting) : updater
      patchSearch({ sort: serializeSort(next), page: undefined })
    },
    [sorting, patchSearch],
  )

  const setColumnFilters = useCallback(
    (updater: ColumnFiltersState | ((prev: ColumnFiltersState) => ColumnFiltersState)) => {
      const next = typeof updater === 'function' ? updater(columnFilters) : updater
      // 先清掉所有已有 filter.*，再写入新的；同时回第一页
      const cleared: Record<string, string | undefined> = {}
      for (const key of Object.keys(rawSearch)) {
        if (key.startsWith(COLUMN_FILTER_PREFIX)) cleared[key] = undefined
      }
      patchSearch({ ...cleared, ...serializeColumnFilters(next), page: undefined })
    },
    [columnFilters, rawSearch, patchSearch],
  )

  const setExtraFilter = useCallback(
    (key: string, value: string) => {
      patchSearch({ [key]: value === '' ? undefined : value, page: undefined })
    },
    [patchSearch],
  )

  const activeFilterCount = useMemo(
    () => Object.keys(extraFilters).length + columnFilters.length,
    [extraFilters, columnFilters],
  )

  const reset = useCallback(() => {
    const patch: Record<string, string | undefined> = { page: undefined, size: undefined, sort: undefined }
    for (const key of filterKeys ?? []) patch[key] = undefined
    for (const key of Object.keys(rawSearch)) {
      if (key.startsWith(COLUMN_FILTER_PREFIX)) patch[key] = undefined
    }
    patchSearch(patch)
  }, [filterKeys, rawSearch, patchSearch])

  return {
    pagination,
    setPagination,
    sorting,
    setSorting,
    columnFilters,
    setColumnFilters,
    extraFilters,
    setExtraFilter,
    reset,
    activeFilterCount,
    isFiltered: activeFilterCount > 0,
  }
}
