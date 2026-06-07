<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { NCard, NDataTable, NInput, NSelect, NButton, NSpace, NModal, NDescriptions, NDescriptionsItem, useMessage } from 'naive-ui'
import type { DataTableColumns, SelectOption } from 'naive-ui'
import { useSandboxAppStore } from '@/stores/sandboxAppStore'
import StatusBadge from '@/components/StatusBadge.vue'
import MetricCard from '@/components/MetricCard.vue'
import AdvancedFilterBar from '@/components/AdvancedFilterBar.vue'
import BatchActionToolbar from '@/components/BatchActionToolbar.vue'
import type { SandboxApp } from '@/types'

const appStore = useSandboxAppStore()
const message = useMessage()

const loading = ref(false)
const searchText = ref('')
const statusFilter = ref<string | null>(null)
const selectedRowKeys = ref<string[]>([])
const filterConditions = ref<import('@/types/ui').FilterCondition[]>([])
const showDetailModal = ref(false)
const selectedApp = ref<SandboxApp | null>(null)

const statusOptions: SelectOption[] = [
  { label: '全部', value: '' },
  { label: '活跃', value: 'active' },
  { label: '暂停', value: 'suspended' },
  { label: '未激活', value: 'inactive' },
  { label: '已归档', value: 'archived' },
  { label: '待审核', value: 'pending_review' }
]

const filterFields: Array<{
  key: string
  label: string
  type: 'text' | 'select' | 'date' | 'number'
  options?: Array<{ label: string; value: string | number }>
}> = [
  { key: 'code', label: '应用编号', type: 'text' },
  { key: 'name', label: '应用名称', type: 'text' },
  { key: 'owner', label: '负责人', type: 'text' },
  { key: 'status', label: '状态', type: 'select', options: statusOptions.filter(o => o.value !== '').map(o => ({ label: o.label as string, value: o.value as string })) }
]

const columns: DataTableColumns<SandboxApp> = [
  { type: 'selection', width: 50 },
  { title: '应用编号', key: 'code', width: 180, fixed: 'left' },
  { title: '应用名称', key: 'name', width: 200, ellipsis: { tooltip: true } },
  { title: '负责人', key: 'owner', width: 120 },
  { title: '状态', key: 'status', width: 120, render: (row) => h(StatusBadge, { status: row.status }) },
  { title: '环境', key: 'environment', width: 100 },
  { title: '等级', key: 'tier', width: 100 },
  { title: '创建时间', key: 'createdAt', width: 180, render: (row) => formatDate(row.createdAt) },
  { title: '更新时间', key: 'updatedAt', width: 180, render: (row) => formatDate(row.updatedAt) },
  {
    title: '操作',
    key: 'actions',
    width: 150,
    fixed: 'right',
    render: (row) => h(NSpace, { size: 'small' }, () => [
      h(NButton, { size: 'small', text: true, type: 'primary', onClick: () => viewDetail(row) }, { default: () => '查看' }),
      h(NButton, { size: 'small', text: true, type: 'warning', onClick: () => suspendApp(row) }, { default: () => '暂停' })
    ])
  }
]

const filteredApps = computed(() => {
  let result = appStore.apps

  if (searchText.value) {
    const search = searchText.value.toLowerCase()
    result = result.filter(app =>
      app.code.toLowerCase().includes(search) ||
      app.name.toLowerCase().includes(search) ||
      app.owner.toLowerCase().includes(search)
    )
  }

  if (statusFilter.value) {
    result = result.filter(app => app.status === statusFilter.value)
  }

  return result
})

const metrics = computed(() => [
  { title: '沙箱应用总数', value: appStore.apps.length, icon: '📦', color: '#1890ff' },
  { title: '活跃应用', value: appStore.apps.filter(a => a.status === 'active').length, icon: '✓', color: '#52c41a' },
  { title: '待审核应用', value: appStore.apps.filter(a => a.status === 'inactive').length, icon: '⏳', color: '#faad14' },
  { title: '已归档应用', value: appStore.apps.filter(a => a.status === 'archived').length, icon: '📁', color: '#8c8c8c' }
])

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function viewDetail(app: SandboxApp) {
  selectedApp.value = app
  showDetailModal.value = true
}

async function suspendApp(app: SandboxApp) {
  await appStore.updateApp(app.id, { status: 'suspended' })
  message.success(`应用 ${app.name} 已暂停`)
}

function handleBatchAction(type: string) {
  if (type === 'approve') {
    selectedRowKeys.value.forEach(id => {
      appStore.updateApp(id, { status: 'active' })
    })
    message.success(`已通过 ${selectedRowKeys.value.length} 个应用`)
  } else if (type === 'export') {
    message.info('导出功能已触发')
  }
  selectedRowKeys.value = []
}

onMounted(async () => {
  loading.value = true
  try {
    await appStore.fetchApps()
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="dashboard-view">
    <div class="page-header">
      <h2 class="page-title">沙箱应用总览</h2>
      <p class="page-subtitle">查看和管理所有沙箱应用，快速筛选和批量操作</p>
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
      <div class="filter-section">
        <NInput
          v-model:value="searchText"
          placeholder="搜索应用编号、名称或负责人..."
          clearable
          style="width: 280px"
        />
        <NSelect
          v-model:value="statusFilter"
          :options="statusOptions"
          placeholder="筛选状态"
          clearable
          style="width: 160px"
        />
      </div>

      <AdvancedFilterBar
        v-model="filterConditions"
        :fields="filterFields"
        @search="() => {}"
        @reset="() => { searchText = ''; statusFilter = null }"
      />

      <BatchActionToolbar
        :selected-count="selectedRowKeys.length"
        :operations="[]"
        @execute="handleBatchAction"
        @clear="selectedRowKeys = []"
      />

      <NDataTable
        v-model:selected-row-keys="selectedRowKeys"
        :columns="columns"
        :data="filteredApps"
        :loading="loading"
        :pagination="{ pageSize: 10 }"
        :scroll-x="1200"
        :row-key="(row: any) => row.id"
        size="small"
      />
    </NCard>

    <NModal
      v-model:show="showDetailModal"
      preset="card"
      :title="selectedApp?.name"
      style="width: 640px"
    >
      <NDescriptions v-if="selectedApp" :column="2" bordered>
        <NDescriptionsItem label="应用编号">{{ selectedApp.code }}</NDescriptionsItem>
        <NDescriptionsItem label="负责人">{{ selectedApp.owner }}</NDescriptionsItem>
        <NDescriptionsItem label="状态">
          <StatusBadge :status="selectedApp.status" />
        </NDescriptionsItem>
        <NDescriptionsItem label="环境">{{ selectedApp.environment }}</NDescriptionsItem>
        <NDescriptionsItem label="等级">{{ selectedApp.tier }}</NDescriptionsItem>
        <NDescriptionsItem label="联系邮箱">{{ selectedApp.contactEmail }}</NDescriptionsItem>
        <NDescriptionsItem label="创建时间" :span="2">{{ formatDate(selectedApp.createdAt) }}</NDescriptionsItem>
        <NDescriptionsItem label="更新时间" :span="2">{{ formatDate(selectedApp.updatedAt) }}</NDescriptionsItem>
        <NDescriptionsItem label="描述" :span="2">{{ selectedApp.description }}</NDescriptionsItem>
      </NDescriptions>
    </NModal>
  </div>
</template>

<style scoped>
.dashboard-view {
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

.filter-section {
  display: flex;
  gap: 12px;
  margin-bottom: 16px;
}
</style>
