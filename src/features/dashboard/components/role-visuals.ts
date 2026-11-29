import type { TeamRole } from '@/stores/org-store'

/**
 * 岗位可视化配色表（首页环图与指标占比条共用）。
 *
 * 单独成文件而不是从 `role-distribution.tsx` 导出：那里只应导出组件，
 * 否则 React Fast Refresh 会提示「文件里混了非组件导出」。
 *
 * 三个岗位共用一套主色阶（管理员最深 → 查看者最浅），颜色全部走主题变量，
 * 深色模式下 `primary` 自动变亮，不需要为两套主题各写一份。
 */
export const ROLE_VISUAL: Record<TeamRole, { bar: string; dot: string; stroke: string }> = {
  'team-admin': { bar: 'bg-primary', dot: 'bg-primary', stroke: 'stroke-primary' },
  analyst: { bar: 'bg-primary/60', dot: 'bg-primary/60', stroke: 'stroke-primary/60' },
  viewer: { bar: 'bg-primary/35', dot: 'bg-primary/35', stroke: 'stroke-primary/35' },
}

/** 指标卡占比条用的背景色 class（与环图同源） */
export function roleBarClass(role: TeamRole): string {
  return ROLE_VISUAL[role].bar
}
