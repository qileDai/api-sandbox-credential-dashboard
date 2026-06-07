<script setup lang="ts">
import { ref, onMounted, h } from 'vue'
import { NCard, NTabs, NTabPane, NDataTable, NButton, NSelect, NTag, NSpace, useMessage } from 'naive-ui'
import type { DataTableColumns, SelectOption } from 'naive-ui'
import { useCredentialStore } from '@/stores/credentialStore'
import { useCallSampleStore } from '@/stores/callSampleStore'
import { useSandboxAppStore } from '@/stores/sandboxAppStore'
import StatusBadge from '@/components/StatusBadge.vue'
import DetailDrawer from '@/components/DetailDrawer.vue'
import type { TestCredential, CallSample } from '@/types'

const credentialStore = useCredentialStore()
const callSampleStore = useCallSampleStore()
const appStore = useSandboxAppStore()
const message = useMessage()

const loading = ref(false)
const activeTab = ref('credentials')
const selectedCredentialId = ref<string | null>(null)
const showCredentialDrawer = ref(false)

const credentialStatusOptions: SelectOption[] = [
  { label: '全部状态', value: '' },
  { label: '活跃', value: 'active' },
  { label: '暂停', value: 'suspended' }
]

const sampleCategoryOptions: SelectOption[] = [
  { label: '全部类别', value: '' },
  { label: '速率限制', value: 'rate_limit' },
  { label: '配额', value: 'quota' }
]

function getAppName(appId: string): string {
  const app = appStore.getAppById(appId)
  return app?.name || appId
}

const credentialColumns: DataTableColumns<TestCredential> = [
  { type: 'selection', width: 50 },
  { title: '凭证ID', key: 'credentialId', width: 240 },
  { title: '关联应用', key: 'sandboxAppId', width: 180, render: (row) => getAppName(row.sandboxAppId) },
  { title: '类型', key: 'type', width: 100 },
  { title: '优先级', key: 'priority', width: 100, render: (row) => hPriorityTag(row.priority) },
  { title: '状态', key: 'status', width: 120, render: (row) => h(StatusBadge, { status: row.status }) },
  { title: '使用次数', key: 'usageCount', width: 100 },
  { title: '最近使用', key: 'lastUsedAt', width: 180, render: (row) => row.lastUsedAt ? formatDate(row.lastUsedAt) : '从未使用' },
  { title: '操作', key: 'actions', width: 120, render: (row) => h(NSpace, { size: 'small' }, () => [
    h(NButton, { size: 'small', text: true, type: 'primary', onClick: () => viewCredentialDetail(row) }, { default: () => '编辑' })
  ]) }
]

const sampleColumns: DataTableColumns<CallSample> = [
  { type: 'selection', width: 50 },
  { title: '规则编码', key: 'ruleCode', width: 200 },
  { title: '描述', key: 'description', width: 200, ellipsis: { tooltip: true } },
  { title: '类别', key: 'category', width: 120 },
  { title: '阈值', key: 'threshold', width: 100 },
  { title: '权重', key: 'weight', width: 80 },
  { title: '生效时间', key: 'effectiveFrom', width: 180, render: (row) => formatDate(row.effectiveFrom) },
  { title: '操作', key: 'actions', width: 120, render: () => h(NSpace, { size: 'small' }, () => [
    h(NButton, { size: 'small', text: true, type: 'primary' }, { default: () => '编辑' })
  ]) }
]

function hPriorityTag(priority: string) {
  return h(NTag, { size: 'small' }, { default: () => priority })
}

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString('zh-CN')
}

function viewCredentialDetail(credential: TestCredential) {
  selectedCredentialId.value = credential.id
  showCredentialDrawer.value = true
}

function handleTabChange(tab: string) {
  activeTab.value = tab
}

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      credentialStore.fetchCredentials(),
      callSampleStore.fetchCallSamples(),
      appStore.fetchApps()
    ])
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="credential-maintenance-view">
    <div class="page-header">
      <h2 class="page-title">测试凭证与调用样例明细维护</h2>
      <p class="page-subtitle">维护测试凭证详情和调用样例配置</p>
    </div>

    <NCard>
      <NTabs :value="activeTab" type="line" @update:value="handleTabChange">
        <NTabPane name="credentials" tab="测试凭证">
          <div class="tab-toolbar">
            <NSelect
              :options="credentialStatusOptions"
              placeholder="筛选状态"
              clearable
              style="width: 160px"
            />
            <NButton type="primary">+ 添加凭证</NButton>
          </div>

          <NDataTable
            :columns="credentialColumns"
            :data="credentialStore.credentials"
            :loading="loading"
            :pagination="{ pageSize: 10 }"
            :scroll-x="1200"
            :row-key="(row: any) => row.id"
            size="small"
          />
        </NTabPane>

        <NTabPane name="samples" tab="调用样例">
          <div class="tab-toolbar">
            <NSelect
              :options="sampleCategoryOptions"
              placeholder="筛选类别"
              clearable
              style="width: 160px"
            />
            <NButton type="primary">+ 添加样例</NButton>
          </div>

          <NDataTable
            :columns="sampleColumns"
            :data="callSampleStore.callSamples"
            :loading="loading"
            :pagination="{ pageSize: 10 }"
            :scroll-x="1200"
            :row-key="(row: any) => row.id"
            size="small"
          />
        </NTabPane>
      </NTabs>
    </NCard>

    <DetailDrawer
      v-model:visible="showCredentialDrawer"
      :state="{ visible: showCredentialDrawer, type: 'credential', id: selectedCredentialId, mode: 'edit' }"
      @edit="(id: string) => message.info(`编辑凭证 ${id}`)"
    />
  </div>
</template>

<style scoped>
.credential-maintenance-view {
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

.tab-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
</style>
