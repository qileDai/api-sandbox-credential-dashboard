<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { NCard, NDataTable, NButton, NSelect, NTag, NSpace, NModal, NUpload, useMessage, NInput } from 'naive-ui'
import type { DataTableColumns, UploadFileInfo, SelectOption } from 'naive-ui'
import { useDeveloperNoteStore } from '@/stores/developerNoteStore'
import { useSandboxAppStore } from '@/stores/sandboxAppStore'
import { generateExportData } from '@/utils/calculations'
import MetricCard from '@/components/MetricCard.vue'
import AuditLogStream from '@/components/AuditLogStream.vue'
import ImportPreviewTable from '@/components/ImportPreviewTable.vue'
import FieldMappingWizard from '@/components/FieldMappingWizard.vue'
import type { DeveloperNote } from '@/types'

const noteStore = useDeveloperNoteStore()
const appStore = useSandboxAppStore()
const message = useMessage()

const loading = ref(false)
const showImportModal = ref(false)
const showMappingWizard = ref(false)
const importData = ref<any[]>([])
const mappedData = ref<any[]>([])
const filterAction = ref<string | null>(null)
const searchText = ref('')

const actionOptions: SelectOption[] = [
  { label: '全部操作', value: '' },
  { label: '创建', value: 'create' },
  { label: '更新', value: 'update' },
  { label: '删除', value: 'delete' },
  { label: '批准', value: 'approve' },
  { label: '拒绝', value: 'reject' },
  { label: '暂停', value: 'suspend' }
]

const columns: DataTableColumns<DeveloperNote> = [
  { title: '操作人', key: 'operator', width: 120 },
  { title: '动作', key: 'action', width: 100, render: (row) => hActionTag(row.action) },
  { title: '前状态', key: 'previousState', width: 120, ellipsis: { tooltip: true } },
  { title: '后状态', key: 'newState', width: 120, ellipsis: { tooltip: true } },
  { title: '原因', key: 'reason', width: 200, ellipsis: { tooltip: true } },
  { title: '时间', key: 'timestamp', width: 180, render: (row) => formatDate(row.timestamp) }
]

function hActionTag(action: string) {
  const labels: Record<string, string> = {
    create: '创建',
    update: '更新',
    delete: '删除',
    approve: '批准',
    reject: '拒绝',
    suspend: '暂停',
    restore: '恢复',
    export: '导出',
    import: '导入'
  }
  return h(NTag, { size: 'small' }, { default: () => labels[action] || action })
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString('zh-CN')
}

const filteredNotes = computed(() => {
  let result = noteStore.notes

  if (filterAction.value) {
    result = result.filter(n => n.action === filterAction.value)
  }

  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    result = result.filter(n =>
      n.operator.toLowerCase().includes(search) ||
      n.reason.toLowerCase().includes(search)
    )
  }

  return result
})

const metrics = computed(() => [
  { title: '总记录数', value: noteStore.notes.length, icon: '📝', color: '#1890ff' },
  { title: '本周新增', value: noteStore.notes.filter(n => new Date(n.timestamp) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length, icon: '🆕', color: '#52c41a' },
  { title: '待审核', value: noteStore.notes.filter(n => n.action === 'approve' && !n.newState).length, icon: '⏳', color: '#faad14' },
  { title: '已归档', value: noteStore.notes.filter(n => n.newState === 'archived').length, icon: '📁', color: '#8c8c8c' }
])

const auditEvents = computed(() =>
  noteStore.notes.slice(0, 20).map(n => ({
    id: n.id,
    timestamp: n.timestamp,
    title: `${n.operator} 执行了 ${n.action}`,
    description: n.reason,
    type: (n.action === 'delete' ? 'error' : n.action === 'create' ? 'success' : 'info') as 'info' | 'warning' | 'error' | 'success',
    operator: n.operator
  }))
)

const sourceFields = [
  { key: 'operator', label: '操作人', type: 'string' },
  { key: 'action', label: '动作', type: 'string' },
  { key: 'previousState', label: '前状态', type: 'string' },
  { key: 'newState', label: '后状态', type: 'string' },
  { key: 'reason', label: '原因', type: 'string' }
]

const targetFields = [
  { key: 'operator', label: '操作人', type: 'string', required: true },
  { key: 'action', label: '动作', type: 'string', required: true },
  { key: 'previousState', label: '前状态', type: 'string', required: false },
  { key: 'newState', label: '后状态', type: 'string', required: false },
  { key: 'reason', label: '原因', type: 'string', required: false },
  { key: 'timestamp', label: '时间', type: 'date', required: true }
]

function handleImport(file: UploadFileInfo) {
  const reader = new FileReader()
  reader.onload = (e) => {
    try {
      const text = e.target?.result as string
      const lines = text.split('\n').filter(l => l.trim())
      const headers = lines[0].split(',')
      const data = lines.slice(1).map(line => {
        const values = line.split(',')
        const row: Record<string, unknown> = {}
        headers.forEach((h, i) => {
          row[h.trim()] = values[i]?.trim() || ''
        })
        return row
      })
      importData.value = data
      showImportModal.value = true
    } catch {
      message.error('文件格式错误')
    }
  }
  reader.readAsText(file.file as File)
  return false
}

function handleMappingConfirm(mappings: any[]) {
  mappedData.value = importData.value.map(row => {
    const mapped: Record<string, unknown> = {}
    mappings.forEach(m => {
      mapped[m.targetField] = row[m.sourceField]
    })
    mapped.timestamp = new Date().toISOString()
    return mapped
  })
  showMappingWizard.value = false
  message.success(`已映射 ${mappedData.value.length} 条数据`)
}

function handleImportConfirm(validRows: any[]) {
  validRows.forEach(row => {
    noteStore.createNote({
      operator: row.operator || '导入',
      action: row.action || 'create',
      previousState: row.previousState || '',
      newState: row.newState || '',
      reason: row.reason || '批量导入',
      timestamp: new Date().toISOString()
    })
  })
  message.success(`成功导入 ${validRows.length} 条记录`)
  showImportModal.value = false
}

function handleExport() {
  const csv = generateExportData(
    filteredNotes.value.map(n => ({
      operator: n.operator,
      action: n.action,
      previousState: n.previousState,
      newState: n.newState,
      reason: n.reason,
      timestamp: n.timestamp
    })),
    ['operator', 'action', 'previousState', 'newState', 'reason', 'timestamp'],
    'csv'
  )

  const blob = new Blob([csv], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `developer_notes_${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)

  message.success('导出成功')
}

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      noteStore.fetchNotes(),
      appStore.fetchApps()
    ])
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="developer-notes-view">
    <div class="page-header">
      <h2 class="page-title">开发者备注归档和导入导出</h2>
      <p class="page-subtitle">管理开发者操作记录，支持导入导出</p>
    </div>

    <div class="metrics-row">
      <MetricCard
        v-for="m in metrics"
        :key="m.title"
        :title="m.title"
        :value="m.value"
        :icon="m.icon"
        :color="m.color"
      />
    </div>

    <NGrid :cols="2" :x-gap="16" :y-gap="16">
      <NGi>
        <NCard title="备注记录">
          <template #header-extra>
            <NSpace>
              <NInput
                v-model:value="searchText"
                placeholder="搜索..."
                clearable
                style="width: 160px"
              />
              <NSelect
                v-model:value="filterAction"
                :options="actionOptions"
                placeholder="筛选动作"
                clearable
                style="width: 120px"
              />
              <NUpload
                :show-file-list="false"
                accept=".csv"
                :before-upload="handleImport"
              >
                <NButton>导入</NButton>
              </NUpload>
              <NButton type="primary" @click="handleExport">导出</NButton>
            </NSpace>
          </template>

          <NDataTable
            :columns="columns"
            :data="filteredNotes"
            :loading="loading"
            :pagination="{ pageSize: 10 }"
            :scroll-x="1000"
            :row-key="(row: any) => row.id"
            size="small"
          />
        </NCard>
      </NGi>

      <NGi>
        <AuditLogStream
          :events="auditEvents"
          title="操作日志流"
        />
      </NGi>
    </NGrid>

    <NModal
      v-model:show="showImportModal"
      preset="card"
      title="导入预检"
      style="width: 800px"
    >
      <ImportPreviewTable
        :rows="importData.map((row, index) => ({
          rowIndex: index,
          data: row,
          status: row.operator && row.action ? 'valid' : 'invalid',
          errors: !row.operator ? [{ field: 'operator', message: '操作人必填' }] : [],
          warnings: []
        }))"
        @confirm="handleImportConfirm"
        @cancel="showImportModal = false"
      />
    </NModal>

    <NModal
      v-model:show="showMappingWizard"
      preset="card"
      title="字段映射"
      style="width: 800px"
    >
      <FieldMappingWizard
        :source-fields="sourceFields"
        :target-fields="targetFields"
        :model-value="[]"
        @confirm="handleMappingConfirm"
        @cancel="showMappingWizard = false"
      />
    </NModal>
  </div>
</template>

<style scoped>
.developer-notes-view {
  padding: 0;
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 4px;
}

.page-subtitle {
  font-size: 14px;
  color: #8c8c8c;
}

.metrics-row {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 24px;
}
</style>
