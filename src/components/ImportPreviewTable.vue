<script setup lang="ts">
import { computed, h } from 'vue'
import { NDataTable, NButton, NTag, NAlert, NSpace } from 'naive-ui'
import type { DataTableColumns } from 'naive-ui'
import type { ImportPreviewRow } from '@/types/ui'

interface Props {
  rows: ImportPreviewRow[]
  loading?: boolean
  showWarnings?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  showWarnings: true
})

const emit = defineEmits<{
  'confirm': [validRows: ImportPreviewRow[]]
  'cancel': []
  'fix': [row: ImportPreviewRow, field: string]
}>()

const validRows = computed(() => props.rows.filter(r => r.status === 'valid'))
const invalidRows = computed(() => props.rows.filter(r => r.status === 'invalid'))
const warningRows = computed(() => props.rows.filter(r => r.status === 'warning'))

const statusTagType = (status: string) => {
  const map: Record<string, 'success' | 'error' | 'warning' | 'info'> = {
    valid: 'success',
    invalid: 'error',
    warning: 'warning',
    pending: 'info'
  }
  return map[status] || 'info'
}

const statusLabel = (status: string) => {
  const map: Record<string, string> = {
    valid: '有效',
    invalid: '无效',
    warning: '警告',
    pending: '待处理'
  }
  return map[status] || '待处理'
}

const formatErrors = (errors: Array<{field: string; message: string}>) => {
  if (!errors || errors.length === 0) return '-'
  return errors.map(e => `${e.field}: ${e.message}`).join('; ')
}

const formatWarnings = (warnings: Array<{field: string; message: string}>) => {
  if (!warnings || warnings.length === 0) return '-'
  return warnings.map(w => `${w.field}: ${w.message}`).join('; ')
}

const formatData = (data: Record<string, unknown>) => {
  const entries = Object.entries(data).slice(0, 3)
  const result = entries.map(([k, v]) => `${k}: ${v}`).join(', ')
  return result + (Object.keys(data).length > 3 ? '...' : '')
}

const columns: DataTableColumns<ImportPreviewRow> = [
  {
    title: '行号',
    key: 'rowIndex',
    width: 80,
    fixed: 'left',
    render: (row) => row.rowIndex + 1
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render: (row) => {
      return h(NTag, {
        type: statusTagType(row.status),
        size: 'small'
      }, { default: () => statusLabel(row.status) })
    }
  },
  {
    title: '数据预览',
    key: 'data',
    ellipsis: { tooltip: true },
    render: (row) => formatData(row.data)
  },
  {
    title: '错误信息',
    key: 'errors',
    render: (row) => formatErrors(row.errors)
  },
  {
    title: '警告信息',
    key: 'warnings',
    render: (row) => formatWarnings(row.warnings)
  },
  {
    title: '操作',
    key: 'actions',
    width: 120,
    fixed: 'right',
    render: (row) => {
      if (row.status === 'invalid' && row.errors.length > 0) {
        return h(NButton, {
          size: 'small',
          text: true,
          type: 'primary',
          onClick: () => emit('fix', row, row.errors[0].field)
        }, { default: () => '修复' })
      }
      return '-'
    }
  }
]

function handleConfirm() {
  emit('confirm', validRows.value)
}

function handleCancel() {
  emit('cancel')
}
</script>

<template>
  <div class="import-preview-table">
    <NAlert type="info" style="margin-bottom: 16px">
      <template #icon>📋</template>
      共 {{ rows.length }} 行，其中 {{ validRows.length }} 行有效，{{ invalidRows.length }} 行无效，{{ warningRows.length }} 行警告
    </NAlert>

    <NDataTable
      :columns="columns"
      :data="rows"
      :loading="loading"
      :pagination="{ pageSize: 10 }"
      :scroll-x="800"
      :row-key="(row: any) => row.rowIndex"
      size="small"
    />

    <div class="actions">
      <NSpace justify="end" style="margin-top: 16px">
        <NButton @click="handleCancel">取消</NButton>
        <NButton type="primary" :disabled="validRows.length === 0" @click="handleConfirm">
          导入 {{ validRows.length }} 行
        </NButton>
      </NSpace>
    </div>
  </div>
</template>

<style scoped>
.import-preview-table {
  padding: 8px 0;
}

.actions {
  margin-top: 16px;
}
</style>
