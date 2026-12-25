import { useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'
import { toast } from '@/components/ui/sonner'
import { Link2, Loader2, SearchX, Unlink } from 'lucide-react'

import { ActionButtons } from '@/components/action-bar'
import { NoteCallout } from '@/components/note-callout'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { TABLEAU_CONFIG } from '@/features/tableau/config'
import { siteUsersQueryOptions } from '@/features/tableau/lib/tableau-users-api'
import { useSiteRoleLabel } from '@/features/tableau/use-site-role-label'
import { tableauUsernameIssue, useOrgStore, type OrgUser } from '@/stores/org-store'

interface TableauBindingDialogProps {
  user: OrgUser
  open: boolean
  onOpenChange: (open: boolean) => void
}

const CLEAR_VALUE = '__clear__'

/**
 * 为应用用户绑定 Tableau Server / Cloud 站点用户。
 *
 * 两种录入方式：
 *   · **从站点用户选择**：走 Tableau REST `GET /sites/{id}/users`，能看到登录名 + 站点角色，
 *     避免把邮箱写错（需要当前操作者本身是 Tableau 站点管理员）；
 *   · **手动输入**：站点用户列表不可用，或要绑定尚未在列表里的登录名时使用。
 *
 * 提交走 `PATCH /api/users/:id`（只系统管理员可改），成功后 `org-store` 刷新快照；
 * 若改的是当前登录人自己，同时清空 Query 缓存，立刻以新 `sub` 重新签发 JWT。
 */
export function TableauBindingDialog({ user, open, onOpenChange }: TableauBindingDialogProps) {
  const { t } = useTranslation()
  const roleLabel = useSiteRoleLabel()
  const users = useOrgStore((s) => s.users)
  const updateUser = useOrgStore((s) => s.updateUser)
  const query = useQuery({ ...siteUsersQueryOptions(), enabled: open })

  const currentBinding = user.tableauUsername?.trim() ?? ''
  const [mode, setMode] = useState<'select' | 'manual'>('select')
  const [selected, setSelected] = useState(currentBinding || CLEAR_VALUE)
  const [manual, setManual] = useState(currentBinding)
  const [saving, setSaving] = useState(false)

  const value = mode === 'select' ? (selected === CLEAR_VALUE ? '' : selected) : manual.trim()
  const problem = tableauUsernameIssue(value, users, user.id)
  const effectiveSub = currentBinding || TABLEAU_CONFIG.embedUser

  const options = useMemo(() => {
    const rows = (query.data?.users ?? []).map((u) => ({
      name: u.name,
      fullName: u.fullName,
      role: u.siteRole,
    }))
    // 当前绑定可能不在站点用户列表里（列表读取失败、用户已停用等），保留为可见选项避免显示空白
    if (currentBinding && !rows.some((item) => item.name === currentBinding)) {
      rows.unshift({ name: currentBinding, fullName: '', role: '' })
    }
    return rows
  }, [query.data, currentBinding])

  const handleSubmit = async () => {
    if (problem === 'charset') {
      toast.error(t('tableauBinding.charsetError'))
      return
    }
    if (problem === 'taken') {
      toast.error(t('tableauBinding.takenError'))
      return
    }
    setSaving(true)
    try {
      await updateUser(user.id, { tableauUsername: value === '' ? null : value })
      toast.success(
        value === ''
          ? t('tableauBinding.cleared', { name: user.name })
          : t('tableauBinding.saved', { name: user.name, tableauUser: value }),
      )
      onOpenChange(false)
    } catch (error) {
      toast.error(error instanceof Error ? error.message : t('listState.error'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!saving) onOpenChange(next)
      }}
    >
      <DialogContent className="sm:max-w-lg" data-tableau-binding-dialog="">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Link2 className="size-4" />
            {t('tableauBinding.title')}
          </DialogTitle>
          <DialogDescription>
            {t('tableauBinding.subtitle', { name: user.name })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="rounded-md border bg-muted/30 px-3 py-2 text-sm">
            <div className="text-muted-foreground text-xs">
              {t('tableauBinding.effective')}
            </div>
            <div className="font-mono text-sm" data-tableau-binding-effective="">
              {effectiveSub}
            </div>
            <div className="text-muted-foreground mt-1 text-xs">
              {currentBinding
                ? t('tableauBinding.bound', { name: currentBinding })
                : t('tableauBinding.default', { name: TABLEAU_CONFIG.embedUser })}
            </div>
          </div>

          <NoteCallout tone="info" title={t('tableauBinding.title')}>
            <p className="text-muted-foreground max-w-prose">{t('tableauBinding.hint')}</p>
          </NoteCallout>

          <Tabs
            value={mode}
            onValueChange={(next) => setMode(next as 'select' | 'manual')}
          >
            <TabsList className="w-full">
              <TabsTrigger value="select" className="flex-1">
                {t('tableauBinding.sourceSelect')}
              </TabsTrigger>
              <TabsTrigger value="manual" className="flex-1">
                {t('tableauBinding.sourceManual')}
              </TabsTrigger>
            </TabsList>

            <div className="mt-4">
              {mode === 'select' ? (
                <div className="grid gap-2">
                  <Label htmlFor="tableau-binding-select">
                    {t('tableauBinding.selectLabel')}
                  </Label>
                  {query.isLoading ? (
                    <div className="text-muted-foreground flex items-center gap-2 text-sm">
                      <Loader2 className="size-4 animate-spin" />
                      {t('tableauBinding.siteUsersLoading')}
                    </div>
                  ) : (
                    <>
                      <Select
                        value={selected}
                        onValueChange={setSelected}
                        disabled={saving}
                      >
                        <SelectTrigger
                          id="tableau-binding-select"
                          className="w-full"
                          data-tableau-binding-select=""
                        >
                          <SelectValue placeholder={t('tableauBinding.selectPlaceholder')} />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value={CLEAR_VALUE}>
                            {t('tableauBinding.clear')}
                          </SelectItem>
                          {options.map((option) => (
                            <SelectItem key={option.name} value={option.name}>
                              {option.name}
                              {option.fullName && option.fullName !== option.name
                                ? ` · ${option.fullName}`
                                : ''}
                              {option.role ? ` · ${roleLabel(option.role)}` : ''}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {(query.isError || options.length === 0) && (
                        <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                          <SearchX className="size-3.5" />
                          {t('tableauBinding.siteUsersFailed')}
                        </p>
                      )}
                    </>
                  )}
                </div>
              ) : (
                <div className="grid gap-2">
                  <Label htmlFor="tableau-binding-input">
                    {t('tableauBinding.inputLabel')}
                  </Label>
                  <Input
                    id="tableau-binding-input"
                    value={manual}
                    onChange={(e) => setManual(e.target.value)}
                    placeholder={t('tableauBinding.inputPlaceholder')}
                    autoComplete="off"
                    disabled={saving}
                    data-tableau-binding-input=""
                  />
                  <p className="text-muted-foreground text-xs">
                    {t('tableauBinding.hint')}
                  </p>
                </div>
              )}
            </div>
          </Tabs>
        </div>

        <DialogFooter>
          <div className="flex w-full flex-wrap items-center justify-between gap-2">
            {currentBinding ? (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-muted-foreground"
                disabled={saving}
                onClick={() => {
                  setMode('manual')
                  setManual('')
                  setSelected(CLEAR_VALUE)
                }}
                data-tableau-binding-clear=""
              >
                <Unlink className="size-4" />
                {t('tableauBinding.clear')}
              </Button>
            ) : (
              <span />
            )}
            <ActionButtons
              cancelLabel={t('common.cancel')}
              cancelDisabled={saving}
              onCancel={() => onOpenChange(false)}
              confirmLabel={t('tableauBinding.save')}
              confirmDisabled={saving || problem !== null}
              onConfirm={() => void handleSubmit()}
            />
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
