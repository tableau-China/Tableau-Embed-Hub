import {
  createCoreRowModel,
  createFacetedRowModel,
  createFacetedUniqueValues,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  stockFeatures,
  type CellData,
  type ColumnDef,
  type ReactTable,
  type RowData,
  type TableFeatures,
  type TableMeta,
} from '@tanstack/react-table'

/**
 * 本仓库统一的一套 TanStack Table v9「特性组合」。
 *
 * v9 是破坏性重写：不再有 `useReactTable` + `getCoreRowModel()` 那套「通过 API 名开关行模型」的写法，
 * 而是**在一张表上组合 feature 模块**，行模型用 `create*RowModel()` 工厂挂到 `features` 对象的
 * `coreRowModel / sortedRowModel / filteredRowModel / paginatedRowModel / facetedRowModel /
 * facetedUniqueValues` 槽位上。
 *
 * 为了让全站所有列表页共享同一套能力（排序 / 筛选 / 分页 / 分面 / 行选择 / 列显隐），这里把
 * `stockFeatures`（全部官方特性）+ 六个行模型工厂收成一个 `TABLE_FEATURES` 常量，并派生
 * `TableFeaturesType` 供泛型使用。页面只需 `import { TABLE_FEATURES } from '.../data-table'`，
 * 不要各自拼装特性集合 —— 否则各页行为会悄悄分叉。
 *
 * 注意：`features` 对象里包含行模型**工厂**，它们是每张表实例各建一次的无状态构造函数
 * （`create*RowModel()` 返回工厂，`useTable` 内部调用工厂拿到处理函数），因此共享同一份常量安全。
 */
export const TABLE_FEATURES = {
  ...stockFeatures,
  // 行模型：闭包工厂，useTable 内部按表实例化（不是有状态对象）
  coreRowModel: createCoreRowModel(),
  sortedRowModel: createSortedRowModel(),
  filteredRowModel: createFilteredRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  facetedRowModel: createFacetedRowModel(),
  facetedUniqueValues: createFacetedUniqueValues(),
} as const

/** 由 TABLE_FEATURES 派生的特性类型（供 ColumnDef / Table / Row 的泛型参数使用） */
export type TableFeaturesType = typeof TABLE_FEATURES

/** 页面写列定义时用的友好别名：`AppColumnDef<OrgUser, any>[]` */
export type AppColumnDef<TData extends RowData, TValue extends CellData = unknown> =
  ColumnDef<TableFeaturesType, TData, TValue>

/** 页面里直接标注 table 类型的场景用的别名 */
export type AppTable<TData extends RowData> = ReactTable<TableFeaturesType, TData>

/** 供额外特性/插件声明用的占位（本仓库暂无插件特性） */
export type { TableFeatures, TableMeta }
