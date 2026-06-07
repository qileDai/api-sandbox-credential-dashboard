<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { NCard, NDataTable, NButton, NSelect, NTag, NSpace, NAlert, NModal, useMessage } from 'naive-ui'
import type { DataTableColumns, SelectOption } from 'naive-ui'
import { useExceptionStore } from '@/stores/exceptionStore'
import { useSandboxAppStore } from '@/stores/sandboxAppStore'
import { validateEvidenceCompleteness } from '@/utils/calculations'
import StatusBadge from '@/components/StatusBadge.vue'
import MetricCard from '@/components/MetricCard.vue'
import EvidenceTimeline from '@/components/EvidenceTimeline.vue'
import type { ExceptionRecord } from '@/types'

const exceptionStore = useExceptionStore()
const appStore = useSandboxAppStore()
const message = useMessage()

const loading = ref(false)
const selectedRowKeys = ref<string[]>([])
const showTriageModal = ref(false)
const selectedException = ref<ExceptionRecord | null>(null)

const statusOptions: SelectOption[] = [
  { label: '全部', value: '' },
  { label: '待证据', value: 'pending_evidence' },
  { label: '已开启', value: 'open' },
  { label: '处理中', value: 'in_progress' },
  { label: '已解决', value: 'resolved' },
  { label: '已关闭', value: 'closed' }
]

const columns: DataTableColumns<ExceptionRecord> = [
  { type: 'selection', width: 50 },
  { title: '异常名称', key: 'name', width: 240, ellipsis: { tooltip: true } },
  { title: '类型', key: 'type', width: 120 },
  { title: '严重度', key: 'severity', width: 100, render: (row) => hSeverityTag(row.severity) },
  { title: '状态', key: 'status', width: 120, render: (row) => h(StatusBadge, { status: row.status }) },
  { title: '负责人', key: 'owner', width: 100 },
  { title: '关联应用', key: 'sandboxAppId', width: 180, render: (row) => getAppName(row.sandboxAppId) },
  { title: '截止时间', key: 'deadline', width: 180, render: (row) => formatDate(row.deadline) },
  {
    title: '操作',
    key: 'actions',
    width: 180,
    render: (row) => h(NSpace, { size: 'small' }, () => [
      h(NButton, { size: 'small', text: true, type: 'primary', onClick: () => triageException(row) }, { default: () => '分诊' }),
      h(NButton, { size: 'small', text: true, type: 'info', disabled: row.status === 'resolved' || row.status === 'closed' }, { default: () => '处理' })
    ])
  }
]

function hSeverityTag(severity: string) {
  return h(NTag, { size: 'small' }, { default: () => severity })
}

function formatDate(dateStr?: string): string {
  if (!dateStr) return '-'
  return new Date(dateStr).toLocaleString('zh-CN')
}

function getAppName(appId?: string): string {
  if (!appId) return '-'
  const app = appStore.getAppById(appId)
  return app?.name || '-'
}

const pendingEvidenceExceptions = computed(() =>
  exceptionStore.exceptions.filter(e => e.status === 'pending_evidence')
)

const metrics = computed(() => [
  { title: '待补充证据', value: pendingEvidenceExceptions.value.length, icon: '📋', color: '#722ed1' },
  { title: '已开启异常', value: exceptionStore.exceptions.filter(e => e.status === 'open').length, icon: '🚨', color: '#ff4d4f' },
  { title: '处理中', value: exceptionStore.exceptions.filter(e => e.status === 'in_progress').length, icon: '⏳', color: '#1890ff' },
  { title: '本周已解决', value: exceptionStore.exceptions.filter(e => e.status === 'resolved').length, icon: '✓', color: '#52c41a' }
])

function triageException(exception: ExceptionRecord) {
  selectedException.value = exception

  const evidenceValidation = validateEvidenceCompleteness(
    exception.sandboxAppId,
    exception.credentialId ?? null,
    null
  )

  if (!evidenceValidation.complete) {
    message.warning(`证据不完整，缺少: ${evidenceValidation.missing.join(', ')}`)
  }

  showTriageModal.value = true
}

async function resolveWithEvidence() {
  if (!selectedException.value) return

  await exceptionStore.updateException(selectedException.value.id, {
    status: 'resolved',
    resolvedAt: new Date().toISOString()
  })

  message.success('异常已解决')
  showTriageModal.value = false
}

async function markInProgress() {
  if (!selectedException.value) return

  await exceptionStore.updateException(selectedException.value.id, {
    status: 'in_progress'
  })

  message.info('异常状态已更新为处理中')
  showTriageModal.value = false
}

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      exceptionStore.fetchExceptions(),
      appStore.fetchApps()
    ])
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="exception-triage-view">
    <div class="page-header">
      <h2 class="page-title">凭证长期未用异常分诊队列</h2>
      <p class="page-subtitle">分诊和处理凭证长期未用等异常情况</p>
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

    <NCard>
      <template #header>
        <div class="card-header">
          <span>异常分诊队列</span>
          <NSelect
            :options="statusOptions"
            placeholder="筛选状态"
            clearable
            style="width: 160px"
          />
        </div>
      </template>

      <NAlert
        v-if="pendingEvidenceExceptions.length > 0"
        type="warning"
        title="注意: 待补充证据的异常"
        style="margin-bottom: 16px"
      >
        有 {{ pendingEvidenceExceptions.length }} 个异常缺少必要证据，需要补充完整才能关闭
      </NAlert>

      <NDataTable
        v-model:selected-row-keys="selectedRowKeys"
        :columns="columns"
        :data="exceptionStore.exceptions"
        :loading="loading"
        :pagination="{ pageSize: 10 }"
        :scroll-x="1400"
        :row-key="(row) => row.id"
        size="small"
      />
    </NCard>

    <NModal
      v-model:show="showTriageModal"
      preset="card"
      title="异常分诊"
      style="width: 720px"
    >
      <template v-if="selectedException">
        <div class="triage-info">
          <NAlert type="info">
            <template #icon>📋</template>
            <div>
              <strong>异常名称:</strong> {{ selectedException.name }}<br>
              <strong>类型:</strong> {{ selectedException.type }}<br>
              <strong>严重度:</strong> {{ selectedException.severity }}<br>
              <strong>描述:</strong> {{ selectedException.description }}
            </div>
          </NAlert>

          <EvidenceTimeline
            :events="[
              { id: '1', timestamp: selectedException.createdAt, title: '异常创建', type: 'info' },
              { id: '2', timestamp: new Date().toISOString(), title: '分诊处理', type: 'warning' }
            ]"
            title="异常时间线"
          />
        </div>
      </template>

      <template #footer>
        <NSpace justify="end">
          <NButton @click="showTriageModal = false">取消</NButton>
          <NButton @click="markInProgress">标记处理中</NButton>
          <NButton type="primary" @click="resolveWithEvidence">解决</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.exception-triage-view {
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

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.triage-info {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
