import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui/sonner'
import {
  Bell,
  Building2,
  KeyRound,
  LogIn,
  Palette,
  ShieldCheck,
  UserRound,
} from 'lucide-react'

import { ActionButtons } from '@/components/action-bar'
import { FormField } from '@/components/form-field'
import { PageContainer } from '@/components/page-container'
import { InlinePasswordForm, UsernameForm } from '@/components/org/account-dialogs'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { useZodForm } from '@/components/form-schema'
import { AppearanceTab } from '@/features/settings/appearance-tab'
import { NotificationsTab } from '@/features/settings/notifications-tab'
import { profileFormSchema, type ProfileFormValues } from '@/features/settings/settings-schemas'
import { cn } from '@/lib/utils'
import { formatDateTime } from '@/lib/i18n-format'
import {
  TEAM_ROLE_LABEL_KEYS,
  USER_STATUS_LABEL_KEYS,
  useOrgStore,
  userMemberships,
} from '@/stores/org-store'

/**
 * 设置页 `/profile`（跨团队页面，无 slug）—— **左下角用户菜单的唯一账号入口**。
 *
 * ## 版面（v0.15 起：三块 Tabs）
 *
 *  顶部 Tabs 三分：**资料 / 外观 / 通知**（用户要求：设置收成这三块）。
 *
 *  1. **资料**：保留原先的账号详情 ——
 *     - 身份横幅（头像 + 显示名称 + 角色/状态徽标）；
 *     - Your details（登录名只读 + 改登录名按钮；显示名称 / 邮箱可改；行内改密）；
 *     - 团队归属。
 *     显示名称 / 邮箱现在由 `useZodForm(profileFormSchema)` 驱动（zod 契约），
 *     不再是每页手写的 `nameIssue / emailIssue` 三元表达式。
 *  2. **外观**：只做**主题 + 密度**（用户明确要求，不做社交/简介样例字段）。
 *     主题走 next-themes，密度走 `useDensity`（localStorage）。
 *  3. **通知**：只做**开关**（productUpdates / securityAlerts / weeklyDigest）。
 *
 * ## 为何保留原资料的 DOM 钩子
 *
 * `scripts/check-account.mjs` 依赖 `[data-profile="display-name"]`、
 * `[data-user-menu="username"]`、`[data-profile-action="edit-username"]` 等稳定锚点，
 * 且断言页面只剩「Your details」+「Teams」两张卡 —— 资料 tab 因此**原样迁移**，
 * 只把校验换成 zod。默认打开「资料」tab，保证这些锚点首屏即在。
 */

/** 资料表单里可折叠的两项：只在「资料」tab 内使用 */
type EditableRow = 'username'

/** 「资料」tab 内容 —— 从原 ProfilePage 迁移而来，校验改走 useZodForm */
function ProfileTab() {
  const { t } = useTranslation()
  const users = useOrgStore((s) => s.users)
  const members = useOrgStore((s) => s.members)
  const teams = useOrgStore((s) => s.teams)
  const currentUserId = useOrgStore((s) => s.currentUserId)
  const updateUser = useOrgStore((s) => s.updateUser)

  /** 当前展开的是哪一行：null = 全部收起（默认） */
  const [editing, setEditing] = useState<EditableRow | null>(null)

  const currentUser = users.find((u) => u.id === currentUserId) ?? null

  const form = useZodForm<ProfileFormValues>(
    profileFormSchema,
    {
      name: currentUser?.name ?? '',
      email: currentUser?.email ?? '',
    },
    { t },
  )

  /** 切换身份后把表单对齐到新用户（渲染期派生，替代 effect setState） */
  const [alignedUserId, setAlignedUserId] = useState<number | null>(null)
  if (currentUser && alignedUserId !== currentUser.id) {
    setAlignedUserId(currentUser.id)
    form.setValues({ name: currentUser.name, email: currentUser.email })
  }

  if (!currentUser) return null

  const name = form.values.name.trim()
  const email = form.values.email.trim()

  /**
   * 邮箱唯一性属于**跨字段业务规则**（要查其它用户），不在 zod schema 里 ——
   * schema 只管「格式合法」，这里补一条「与他人不重名」的额外 issue。
   */
  const emailTaken =
    email !== '' &&
    users.some((u) => u.id !== currentUser.id && u.email.toLowerCase() === email.toLowerCase())

  const dirty = name !== currentUser.name || email !== currentUser.email
  const myMemberships = userMemberships(members, currentUser.id)
  const roleLabel = currentUser.isSystemAdmin
    ? t('users.roleSuperAdmin')
    : t('users.roleMember')

  const handleSave = async () => {
    // validate() 会「点了才全报」并把 submitted 置真
    if (!form.validate()) {
      toast.error(t('profile.fixErrors'))
      return
    }
    if (emailTaken) {
      toast.error(t('profile.fixErrors'))
      return
    }
    try {
      await updateUser(currentUser.id, { name, email })
      form.setValues({ name, email })
      toast.success(t('profile.saved'))
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('listState.error'))
    }
  }

  /** 改登录名表单的底部工具条：取消 = 收起（不落库），保存 = 交给表单自己的 submit */
  const renderUsernameFooter = (submit: () => void) => (
    <ActionButtons
      cancelLabel={t('common.cancel')}
      onCancel={() => setEditing(null)}
      confirmLabel={t('common.save')}
      onConfirm={submit}
    />
  )

  const handleDiscard = () => {
    form.setValues({ name: currentUser.name, email: currentUser.email })
  }

  // 邮箱唯一性 issue（只在邮箱本身格式合法时才提示，避免格式错 + 占用错叠在一起）
  const emailTakenIssue =
    emailTaken ? { level: 'error' as const, message: t('users.emailTaken') } : null

  return (
    <div className="flex flex-col gap-6">
      {/* ── 1. 身份横幅：一眼确认「这是不是我」 ───────────────────────── */}
      <Card>
        <CardContent className="flex items-center gap-4">
          <Avatar className="size-14 shrink-0 rounded-xl">
            <AvatarFallback className="rounded-xl text-lg">
              {currentUser.initials}
            </AvatarFallback>
          </Avatar>
          <div className="flex min-w-0 flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="truncate text-lg font-semibold" data-profile="display-name">
                {currentUser.name}
              </h2>
              {currentUser.isSystemAdmin && (
                <Badge className="gap-1">
                  <ShieldCheck className="size-3" />
                  {roleLabel}
                </Badge>
              )}
              <Badge variant={currentUser.status === 'active' ? 'secondary' : 'outline'}>
                {t(USER_STATUS_LABEL_KEYS[currentUser.status])}
              </Badge>
            </div>
            <p className="text-muted-foreground text-xs">
              {t('profile.avatarHint')}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* ── 2. Your details：四行表单，统一 field 布局 ───────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserRound className="size-4" />
            {t('profile.detailsTitle')}
          </CardTitle>
        </CardHeader>
        <CardContent className="flex max-w-3xl flex-col gap-5">
          {/* (1) 登录名：账号主键，只读。改登录名是敏感动作（要当前口令），
              点按钮后在下方展开表单，而不是给一个看起来能改的输入框。 */}
          <div className="flex flex-col gap-3">
            <FormField
              id="profile-username"
              layout="field"
              label={t('users.username')}
              hint={t('profile.usernameHint')}
            >
              <div className="flex items-center gap-2">
                <Input
                  id="profile-username"
                  value={currentUser.username}
                  readOnly
                  disabled
                  className="font-mono"
                  data-user-menu="username"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="shrink-0"
                  onClick={() => setEditing(editing === 'username' ? null : 'username')}
                  data-profile-action="edit-username"
                >
                  <LogIn className="size-4" />
                  {t('profile.changeUsername')}
                </Button>
              </div>
            </FormField>

            {editing === 'username' && (
              <div data-profile-row="username">
                <UsernameForm
                  key={currentUser.id}
                  user={currentUser}
                  onDone={() => setEditing(null)}
                  footer={renderUsernameFooter}
                />
              </div>
            )}
          </div>

          <Separator />

          {/* (2) 显示名称：可改（zod 校验） */}
          <FormField
            id="profile-name"
            layout="field"
            label={t('profile.displayName')}
            hint={t('profile.displayNameHint')}
            issue={form.issue('name')}
          >
            <Input
              value={form.values.name}
              onChange={(e) => form.setValue('name', e.target.value)}
              onBlur={() => form.touch('name')}
              placeholder={t('profile.displayNamePlaceholder')}
              autoComplete="name"
            />
          </FormField>

          {/* (3) 邮箱：可改（zod 校验 + 唯一性额外校验） */}
          <FormField
            id="profile-email"
            layout="field"
            label={t('profile.email')}
            hint={t('profile.emailHint')}
            issue={form.issue('email') ?? (form.shows('email') ? emailTakenIssue : null)}
          >
            <Input
              type="email"
              value={form.values.email}
              onChange={(e) => form.setValue('email', e.target.value)}
              onBlur={() => form.touch('email')}
              placeholder={t('profile.emailPlaceholder')}
              autoComplete="email"
            />
          </FormField>

          {/* (4) 保存 / 放弃：作用于上面两个可编辑字段 */}
          <div className="flex flex-wrap items-center justify-between gap-2 pl-24 sm:pl-32">
            <span
              className={cn(
                'text-xs',
                dirty ? 'text-amber-700 dark:text-amber-300' : 'text-muted-foreground',
              )}
              data-profile="dirty-state"
            >
              {dirty ? t('profile.unsaved') : t('profile.noChanges')}
            </span>
            <ActionButtons
              cancelLabel={t('common.discard')}
              onCancel={handleDiscard}
              cancelDisabled={!dirty}
              confirmLabel={t('common.save')}
              onConfirm={handleSave}
              // 同 /config/smtp：不因校验错误置灰（否则点不动也看不到哪里错了），
              // 只在「没有改动」时禁用；点击后统一揭示所有字段错误。
              confirmDisabled={!dirty}
            />
          </div>

          <Separator />

          {/* (5) 口令：与上面四行同一套「标签 + 控件」节奏，右边显示最近修改时间 */}
          <section data-profile-row="password" className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="flex items-center gap-1.5 text-sm font-medium">
                <KeyRound className="size-4" />
                {t('profile.changePasswordTitle')}
              </span>
              <span className="text-muted-foreground text-xs" data-user-menu="password-state">
                {currentUser.passwordUpdatedAt
                  ? t('profile.passwordUpdatedAt', {
                      time: formatDateTime(currentUser.passwordUpdatedAt),
                    })
                  : t('profile.passwordNotSet')}
              </span>
            </div>
            <div className="pl-24 sm:pl-32">
              <InlinePasswordForm
                key={currentUser.id}
                user={currentUser}
                footer={() => null}
              />
            </div>
          </section>
        </CardContent>
      </Card>

      {/* ── 3. 团队归属：只读徽标列表 ──────────────────────────────────── */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Building2 className="size-4" />
            {t('profile.teams')}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {myMemberships.length === 0 ? (
            <span className="text-muted-foreground text-sm">{t('users.noTeamsAssigned')}</span>
          ) : (
            <ul className="flex flex-wrap gap-2">
              {myMemberships.map((m) => {
                const team = teams.find((x) => x.id === m.teamId)
                if (!team) return null
                return (
                  <li key={m.id}>
                    <Badge variant="outline" className="gap-1.5">
                      {team.name}
                      <span className="text-muted-foreground">
                        · {t(TEAM_ROLE_LABEL_KEYS[m.role])}
                      </span>
                    </Badge>
                  </li>
                )
              })}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

/**
 * 设置页主体：三块 Tabs（资料 / 外观 / 通知）。
 *
 * 默认打开「资料」，因此 `check-account.mjs` 依赖的资料锚点首屏即在；
 * Radix Tabs 默认不挂载未激活面板，所以外观/通知的文案不会污染资料 tab 的正文断言。
 */
export function ProfilePage() {
  const { t } = useTranslation()

  return (
    <PageContainer>
      <Tabs defaultValue="profile" data-settings-tabs="">
        <TabsList className="w-full justify-start sm:w-fit">
          <TabsTrigger value="profile">
            <UserRound />
            {t('settingsForm.tabProfile')}
          </TabsTrigger>
          <TabsTrigger value="appearance">
            <Palette />
            {t('settingsForm.tabAppearance')}
          </TabsTrigger>
          <TabsTrigger value="notifications">
            <Bell />
            {t('settingsForm.tabNotifications')}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="profile" className="pt-2">
          <ProfileTab />
        </TabsContent>
        <TabsContent value="appearance" className="pt-2">
          <AppearanceTab />
        </TabsContent>
        <TabsContent value="notifications" className="pt-2">
          <NotificationsTab />
        </TabsContent>
      </Tabs>
    </PageContainer>
  )
}
