import { describe, expect, it } from 'vitest'

import {
  groupWorkbooksByProject,
  normalizeProjectCoverUrl,
  workbookInProject,
} from './project-group'
import type { TableauProject, TableauWorkbook } from './tableau-api'

function project(id: string, name: string, description?: string): TableauProject {
  return { id, name, description }
}

function workbook(id: string, name: string, projectId?: string, projectName?: string): TableauWorkbook {
  return { id, name, contentUrl: name, projectId, projectName }
}

describe('normalizeProjectCoverUrl', () => {
  it('完整 http(s) URL 视为封面', () => {
    expect(normalizeProjectCoverUrl(' https://img.example.com/a.png?x=1 ')).toBe(
      'https://img.example.com/a.png?x=1',
    )
  })

  it('普通描述或含空格的文本不当作封面', () => {
    expect(normalizeProjectCoverUrl('项目说明')).toBeNull()
    expect(normalizeProjectCoverUrl('see https://img.example.com/a.png')).toBeNull()
    expect(normalizeProjectCoverUrl(undefined)).toBeNull()
  })
})

describe('groupWorkbooksByProject', () => {
  it('按 location.id 归组，保留空项目，并选封面 URL 或工作簿预览图', () => {
    const projects = [
      project('p1', '青岛啤酒', 'https://img.example.com/qingdao.jpg'),
      project('p2', '文化中心'),
      project('p3', '空项目'),
    ]
    const workbooks = [
      workbook('wb1', 'A', 'p1', '青岛啤酒'),
      workbook('wb2', 'B', 'p2', '文化中心'),
      workbook('wb3', 'C', 'p2', '文化中心'),
    ]

    const result = groupWorkbooksByProject(projects, workbooks)
    expect(result).toEqual([
      {
        id: 'p2',
        name: '文化中心',
        description: undefined,
        parentProjectId: undefined,
        workbookCount: 2,
        coverImageUrl: undefined,
        previewWorkbookId: 'wb2',
      },
      {
        id: 'p1',
        name: '青岛啤酒',
        description: 'https://img.example.com/qingdao.jpg',
        parentProjectId: undefined,
        workbookCount: 1,
        coverImageUrl: 'https://img.example.com/qingdao.jpg',
        previewWorkbookId: 'wb1',
      },
      {
        id: 'p3',
        name: '空项目',
        description: undefined,
        parentProjectId: undefined,
        workbookCount: 0,
        coverImageUrl: undefined,
        previewWorkbookId: undefined,
      },
    ])
  })

  it('同名项目优先按 ID 区分，且不丢失 /projects 缺失的工作簿', () => {
    const projects = [project('p1', '同名'), project('p2', '同名')]
    const workbooks = [
      workbook('wb1', 'A', 'p2', '同名'),
      workbook('wb2', 'B', 'unknown-id', '未列出项目'),
    ]

    const result = groupWorkbooksByProject(projects, workbooks)
    expect(result.find((p) => p.id === 'p2')?.workbookCount).toBe(1)
    expect(result.find((p) => p.id === 'p1')?.workbookCount).toBe(0)
    expect(result.find((p) => p.name === '未列出项目')?.workbookCount).toBe(1)
  })

  it('项目列表为空时仍能按工作簿合成项目卡片', () => {
    const result = groupWorkbooksByProject([], [workbook('wb1', 'A', undefined, '旧项目')])
    expect(result).toHaveLength(1)
    expect(result[0]).toMatchObject({ name: '旧项目', workbookCount: 1, previewWorkbookId: 'wb1' })
  })
})

describe('workbookInProject', () => {
  it('有项目 ID 时按 ID 匹配', () => {
    expect(workbookInProject(workbook('wb1', 'A', 'p1', '旧名'), { id: 'p1', name: '新名' })).toBe(
      true,
    )
    expect(workbookInProject(workbook('wb1', 'A', 'p2', '新名'), { id: 'p1', name: '新名' })).toBe(
      false,
    )
  })

  it('合成项目按名称匹配', () => {
    expect(
      workbookInProject(workbook('wb1', 'A', undefined, '旧项目'), {
        id: 'name:旧项目',
        name: '旧项目',
      }),
    ).toBe(true)
  })
})
