<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { NCard, NDataTable, NButton, NSelect, NInput, NInputNumber, NTag, NModal, NForm, NFormItem, NSpace, useMessage } from 'naive-ui'
import type { DataTableColumns, SelectOption } from 'naive-ui'
import { useCredentialStore } from '@/stores/credentialStore'
import { useSandboxAppStore } from '@/stores/sandboxAppStore'
import { useCallSampleStore } from '@/stores/callSampleStore'
import StatusBadge from '@/components/StatusBadge.vue'
import MetricCard from '@/components/MetricCard.vue'
import BatchActionToolbar from '@/components/BatchActionToolbar.vue'
import type { TestCredential, CredentialType, CredentialPriority } from '@/types'

const credentialStore = useCredentialStore()
const appStore = useSandboxAppStore()
const callSampleStore = useCallSampleStore()
const message = useMessage()

const loading = ref(false)
const showCreateModal = ref(false)
const selectedRowKeys = ref<string[]>([])

const newCredential = ref({
  sandboxAppId: '',
  type: 'api_key' as CredentialType,
  priority: 'medium' as CredentialPriority,
  permissions: [] as string[],
  rateLimit: 100,
  remark: ''
})

const credentialTypeOptions: SelectOption[] = [
  { label: 'API Key', value: 'api_key' },
  { label: 'OAuth2', value: 'oauth2' },
  { label: 'JWT', value: 'jwt' },
  { label: 'Custom', value: 'custom' }
]

const priorityOptions: SelectOption[] = [
  { label: '紧急', value: 'critical' },
  { label: '高', value: 'high' },
  { label: '中', value: 'medium' },
  { label: '低', value: 'low' }
]

function getAppName(appId: string): string {
  const app = appStore.getAppById(appId)
  return app?.name || appId
}

const columns: DataTableColumns<TestCredential> = [
  { type: 'selection', width: 50 },
  { title: '凭证ID', key: 'credentialId', width: 240 },
  { title: '关联应用', key: 'sandboxAppId', width: 180, render: (row) => getAppName(row.sandboxAppId) },
  { title: '类型', key: 'type', width: 100 },
  { title: '批次', key: 'batchId', width: 180 },
  { title: '优先级', key: 'priority', width: 100, render: (row) => hPriorityTag(row.priority) },
  { title: '状态', key: 'status', width: 120, render: (row) => h(StatusBadge, { status: row.status }) },
  { title: '使用次数', key: 'usageCount', width: 100 },
  { title: '操作', key: 'actions', width: 150, render: (row) => h(NSpace, { size: 'small' }, () => [
    h(NButton, { size: 'small', text: true, type: 'primary' }, { default: () => '详情' }),
    h(NButton, { size: 'small', text: true, type: 'warning', disabled: row.status !== 'active' }, { default: () => '暂停' })
  ]) }
]

function hPriorityTag(priority: string) {
  return h(NTag, { size: 'small' }, { default: () => priority })
}

const metrics = computed(() => [
  { title: '凭证总数', value: credentialStore.credentials.length, icon: '🔑', color: '#1890ff' },
  { title: '活跃凭证', value: credentialStore.credentials.filter(c => c.status === 'active').length, icon: '✓', color: '#52c41a' },
  { title: '待复核', value: credentialStore.credentials.filter(c => c.status === 'pending_review').length, icon: '⏳', color: '#faad14' },
  { title: '已暂停', value: credentialStore.credentials.filter(c => c.status === 'suspended').length, icon: '⏸', color: '#ff4d4f' }
])

async function createCredential() {
  if (!newCredential.value.sandboxAppId) {
    message.warning('请选择关联应用')
    return
  }

  await credentialStore.createCredential({
    credentialId: `cred-${Date.now()}-${Math.random().toString(36).substr(2, 8)}`,
    type: newCredential.value.type,
    priority: newCredential.value.priority,
    status: 'pending_review',
    sandboxAppId: newCredential.value.sandboxAppId,
    batchId: `batch-${Date.now()}`,
    keyHash: `hash-${Math.random().toString(36).substr(2, 16)}`,
    permissions: newCredential.value.permissions,
    rateLimit: newCredential.value.rateLimit,
    expiresAt: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString(),
    usageCount: 0,
    remark: newCredential.value.remark
  })

  message.success('凭证创建成功，等待审核')
  showCreateModal.value = false
  resetForm()
}

function resetForm() {
  newCredential.value = {
    sandboxAppId: '',
    type: 'api_key',
    priority: 'medium',
    permissions: [],
    rateLimit: 100,
    remark: ''
  }
}

function handleBatchAction(type: string) {
  if (type === 'approve') {
    selectedRowKeys.value.forEach(id => {
      credentialStore.updateCredential(id, { status: 'active' })
    })
    message.success(`已批准 ${selectedRowKeys.value.length} 个凭证`)
  } else if (type === 'suspend') {
    selectedRowKeys.value.forEach(id => {
      credentialStore.updateCredential(id, { status: 'suspended' })
    })
    message.warning(`已暂停 ${selectedRowKeys.value.length} 个凭证`)
  }
  selectedRowKeys.value = []
}

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      credentialStore.fetchCredentials(),
      appStore.fetchApps(),
      callSampleStore.fetchCallSamples()
    ])
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="credential-workspace-view">
    <div class="page-header">
      <h2 class="page-title">发放测试凭证工作区</h2>
      <p class="page-subtitle">创建、发放和管理测试凭证，支持批量操作</p>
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
          <span>凭证列表</span>
          <NButton type="primary" @click="showCreateModal = true">+ 发放新凭证</NButton>
        </div>
      </template>

      <BatchActionToolbar
        :selected-count="selectedRowKeys.length"
        :operations="[]"
        @execute="handleBatchAction"
        @clear="selectedRowKeys = []"
      />

      <NDataTable
        v-model:selected-row-keys="selectedRowKeys"
        :columns="columns"
        :data="credentialStore.credentials"
        :loading="loading"
        :pagination="{ pageSize: 10 }"
        :scroll-x="1400"
        :row-key="(row: any) => row.id"
        size="small"
      />
    </NCard>

    <NModal
      v-model:show="showCreateModal"
      preset="card"
      title="发放测试凭证"
      style="width: 560px"
    >
      <NForm label-placement="left" label-width="100">
        <NFormItem label="关联应用">
          <NSelect
            v-model:value="newCredential.sandboxAppId"
            :options="appStore.apps.map(a => ({ label: a.name, value: a.id }))"
            placeholder="选择沙箱应用"
          />
        </NFormItem>
        <NFormItem label="凭证类型">
          <NSelect
            v-model:value="newCredential.type"
            :options="credentialTypeOptions"
          />
        </NFormItem>
        <NFormItem label="优先级">
          <NSelect
            v-model:value="newCredential.priority"
            :options="priorityOptions"
          />
        </NFormItem>
        <NFormItem label="速率限制">
          <NInputNumber
            v-model:value="newCredential.rateLimit"
            placeholder="请求/分钟"
          />
        </NFormItem>
        <NFormItem label="备注">
          <NInput
            v-model:value="newCredential.remark"
            type="textarea"
            placeholder="输入备注信息"
            :rows="3"
          />
        </NFormItem>
      </NForm>

      <template #footer>
        <NSpace justify="end">
          <NButton @click="showCreateModal = false">取消</NButton>
          <NButton type="primary" @click="createCredential">确认发放</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.credential-workspace-view {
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
</style>
