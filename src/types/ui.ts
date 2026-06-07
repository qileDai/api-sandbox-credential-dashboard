import type { InjectionKey, Ref } from 'vue'

export interface TimelineEvent {
  id: string
  timestamp: string
  title: string
  description?: string
  type: 'info' | 'warning' | 'error' | 'success'
  actor?: string
  operator?: string
  metadata?: Record<string, unknown>
}

export interface FilterCondition {
  field: string
  operator: 'eq' | 'ne' | 'gt' | 'lt' | 'gte' | 'lte' | 'contains' | 'in' | 'between'
  value: unknown
  label?: string
}

export interface SortCondition {
  field: string
  order: 'asc' | 'desc'
}

export interface UIBatchOperation {
  type: string
  ids: string[]
  params?: Record<string, unknown>
  status: 'pending' | 'processing' | 'completed' | 'failed'
  result?: {
    success: number
    failed: number
    errors?: Array<{ id: string; message: string }>
  }
}

export interface ImportPreviewRow {
  rowIndex: number
  data: Record<string, unknown>
  status: 'pending' | 'valid' | 'invalid' | 'warning'
  errors: Array<{ field: string; message: string }>
  warnings: Array<{ field: string; message: string }>
}

export interface RuleConfigDraft {
  id?: string
  name: string
  description: string
  conditions: FilterCondition[]
  actions: Array<{
    type: string
    params: Record<string, unknown>
  }>
  version?: string
  createdAt?: string
  updatedAt?: string
}

export interface FieldMapping {
  sourceField: string
  targetField: string
  transform?: string
  required: boolean
  defaultValue?: unknown
}

export interface DetailDrawerState {
  visible: boolean
  type: 'sandboxApp' | 'credential' | 'callSample' | 'exception' | 'renewal' | 'abnormalCall' | 'developerNote' | 'ruleConfig' | null
  id: string | null
  mode: 'view' | 'edit' | 'create'
}

export const UI_STATE_KEY = Symbol('uiState') as InjectionKey<{
  filterConditions: Ref<FilterCondition[]>
  sortCondition: Ref<SortCondition | null>
  selectedIds: Ref<Set<string>>
  batchOperationQueue: Ref<UIBatchOperation[]>
  ruleConfigDraft: Ref<RuleConfigDraft | null>
  detailDrawer: Ref<DetailDrawerState>
  commandPaletteVisible: Ref<boolean>
  shortcutHelpVisible: Ref<boolean>
}>