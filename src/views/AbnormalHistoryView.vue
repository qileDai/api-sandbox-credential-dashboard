<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { NCard, NDataTable, NButton, NSelect, NTag, NSpace, NModal, NAlert, NGrid, NGi, useMessage } from 'naive-ui'
import type { DataTableColumns, SelectOption } from 'naive-ui'
import { useAbnormalCallStore } from '@/stores/abnormalCallStore'
import { useSandboxAppStore } from '@/stores/sandboxAppStore'
import { determineRiskGroup } from '@/utils/calculations'
import StatusBadge from '@/components/StatusBadge.vue'
import MetricCard from '@/components/MetricCard.vue'
import EvidenceTimeline from '@/components/EvidenceTimeline.vue'
import DiffViewer from '@/components/DiffViewer.vue'
import type { AbnormalCall } from '@/types'

const abnormalCallStore = useAbnormalCallStore()
const appStore = useSandboxAppStore()
const message = useMessage()

const loading = ref(false)
const selectedRowKeys = ref<string[]>([])
const showDetailModal = ref(false)
const selectedCall = ref<AbnormalCall | null>(null)

const statusFilterOptions: SelectOption[] = [
  { label: '全部', value: '' },
  { label: '已开启', value: 'open' },
  { label: '处理中', value: 'in_progress' },
  { label: '已解决', value: 'resolved' }
]

const columns: DataTableColumns<AbnormalCall> = [
  { type: 'selection', width: 50 },
  { title: '指标名称', key: 'metricName', width: 200 },
  { title: '统计周期', key: 'statisticWindow', width: 120 },
  { title: '当前值', key: 'currentValue', width: 100, render: (row) => row.currentValue.toFixed(2) },
  { title: '目标值', key: 'targetValue', width: 100, render: (row) => row.targetValue.toFixed(2) },
  { title: '趋势', key: 'trend', width: 100, render: (row) => hTrendTag(row.trend) },
  { title: '状态', key: 'status', width: 100, render: (row) => h(StatusBadge, { status: row.status }) },
  { title: '解释', key: 'explanation', width: 200, ellipsis: { tooltip: true } },
  {
    title: '操作',
    key: 'actions',
    width: 150,
    render: (row) => h(NSpace, { size: 'small' }, () => [
      h(NButton, { size: 'small', text: true, type: 'primary', onClick: () => viewDetail(row) }, { default: () => '详情' }),
      h(NButton, { size: 'small', text: true, type: 'warning', disabled: row.status === 'resolved' || row.status === 'closed' }, { default: () => '限制' })
    ])
  }
]

function hTrendTag(trend: string) {
  const config: Record<string, { color: string; icon: string }> = {
    up: { color: '#ff4d4f', icon: '↑' },
    down: { color: '#52c41a', icon: '↓' },
    stable: { color: '#8c8c8c', icon: '→' }
  }
  const c = config[trend] || config.stable
  return h(NTag, { size: 'small' }, { default: () => `${c.icon} ${trend}` })
}

const metrics = computed(() => [
  { title: '异常调用总数', value: abnormalCallStore.abnormalCalls.length, icon: '🚨', color: '#ff4d4f' },
  { title: '已开启异常', value: abnormalCallStore.abnormalCalls.filter(c => c.status === 'open').length, icon: '⚡', color: '#fa8c16' },
  { title: '已解决', value: abnormalCallStore.abnormalCalls.filter(c => c.status === 'resolved').length, icon: '🛡', color: '#52c41a' },
  { title: '风险组', value: abnormalCallStore.abnormalCalls.filter(c => {
    const result = determineRiskGroup(c.sandboxAppId, abnormalCallStore.abnormalCalls.filter(a => a.sandboxAppId === c.sandboxAppId).length)
    return result.isRiskGroup
  }).length > 0 ? 1 : 0, icon: '⚠️', color: '#722ed1' }
])

const evidenceEvents = computed(() => [
  { id: '1', timestamp: '2026-05-23T10:00:00Z', title: '异常调用检测', description: '流量突增超过阈值', type: 'warning' as const, operator: '系统' },
  { id: '2', timestamp: '2026-05-23T10:05:00Z', title: '自动限流触发', description: '已启动速率限制', type: 'error' as const, operator: '系统' },
  { id: '3', timestamp: '2026-05-23T10:15:00Z', title: '人工复核', description: '运营人员开始复核', type: 'info' as const, operator: '张明辉' },
  { id: '4', timestamp: '2026-05-23T10:30:00Z', title: '限制确认', description: '确认限制策略生效', type: 'success' as const, operator: '张明辉' }
])

function viewDetail(call: AbnormalCall) {
  selectedCall.value = call
  showDetailModal.value = true
}

async function restrictCall() {
  if (!selectedCall.value) return

  await abnormalCallStore.updateAbnormalCall(selectedCall.value.id, {
    status: 'resolved'
  })

  message.success('异常调用已限制')
  showDetailModal.value = false
}

function exportEvidence() {
  message.info('导出证据功能已触发')
}

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      abnormalCallStore.fetchAbnormalCalls(),
      appStore.fetchApps()
    ])
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="abnormal-history-view">
    <div class="page-header">
      <h2 class="page-title">限制异常调用历史与证据时间线</h2>
      <p class="page-subtitle">查看异常调用历史，记录和追踪限制证据</p>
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
        <NCard title="异常调用记录">
          <template #header-extra>
            <NSelect
              :options="statusFilterOptions"
              placeholder="筛选状态"
              clearable
              style="width: 120px"
            />
          </template>

          <NDataTable
            v-model:selected-row-keys="selectedRowKeys"
            :columns="columns"
            :data="abnormalCallStore.abnormalCalls"
            :loading="loading"
            :pagination="{ pageSize: 10 }"
            :scroll-x="1200"
            :row-key="(row: any) => row.id"
            size="small"
          />
        </NCard>
      </NGi>

      <NGi>
        <EvidenceTimeline
          :events="evidenceEvents"
          title="证据时间线"
        />
      </NGi>
    </NGrid>

    <NModal
      v-model:show="showDetailModal"
      preset="card"
      title="异常调用详情"
      style="width: 640px"
    >
      <template v-if="selectedCall">
        <NAlert type="warning" style="margin-bottom: 16px">
          <template #icon>🚨</template>
          <div>
            <strong>指标:</strong> {{ selectedCall.metricName }}<br>
            <strong>统计周期:</strong> {{ selectedCall.statisticWindow }}<br>
            <strong>当前值:</strong> {{ selectedCall.currentValue.toFixed(2) }} (目标: {{ selectedCall.targetValue.toFixed(2) }})
          </div>
        </NAlert>

        <DiffViewer
          old-value="threshold: 100\nrate: 85"
          new-value="threshold: 100\nrate: 156"
          title="调用量对比"
        />

        <div style="margin-top: 16px">
          <strong>解释:</strong> {{ selectedCall.explanation }}
        </div>
      </template>

      <template #footer>
        <NSpace justify="end">
          <NButton @click="exportEvidence">导出证据</NButton>
          <NButton @click="showDetailModal = false">关闭</NButton>
          <NButton type="primary" @click="restrictCall">确认限制</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.abnormal-history-view {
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
