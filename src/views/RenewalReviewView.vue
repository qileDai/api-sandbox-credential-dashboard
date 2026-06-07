<script setup lang="ts">
import { ref, computed, onMounted, h } from 'vue'
import { NCard, NDataTable, NButton, NSelect, NTag, NSpace, NModal, NAlert, NInput, NForm, NFormItem, useMessage } from 'naive-ui'
import type { DataTableColumns, SelectOption } from 'naive-ui'
import { useRenewalStore } from '@/stores/renewalStore'
import { useCredentialStore } from '@/stores/credentialStore'
import StatusBadge from '@/components/StatusBadge.vue'
import MetricCard from '@/components/MetricCard.vue'
import type { RenewalApplication } from '@/types'

const renewalStore = useRenewalStore()
const credentialStore = useCredentialStore()
const message = useMessage()

const loading = ref(false)
const selectedRowKeys = ref<string[]>([])
const showReviewModal = ref(false)
const selectedRenewal = ref<RenewalApplication | null>(null)
const reviewComment = ref('')

const statusOptions: SelectOption[] = [
  { label: '全部', value: '' },
  { label: '待审核', value: 'pending' },
  { label: '已批准', value: 'approved' },
  { label: '已拒绝', value: 'rejected' }
]

const columns: DataTableColumns<RenewalApplication> = [
  { type: 'selection', width: 50 },
  { title: '证据编号', key: 'evidenceId', width: 150 },
  { title: '摘要', key: 'summary', width: 280, ellipsis: { tooltip: true } },
  { title: '来源', key: 'source', width: 100 },
  { title: '状态', key: 'status', width: 120, render: (row) => h(StatusBadge, { status: row.status }) },
  { title: '确认人', key: 'confirmedBy', width: 120 },
  { title: '复核人', key: 'reviewedBy', width: 120 },
  { title: '申请时间', key: 'createdAt', width: 180, render: (row) => formatDate(row.createdAt) },
  {
    title: '操作',
    key: 'actions',
    width: 150,
    render: (row) => h(NSpace, { size: 'small' }, () => [
      h(NButton, { size: 'small', text: true, type: 'primary', onClick: () => openReview(row) }, { default: () => '复核' }),
      h(NButton, { size: 'small', text: true, type: 'info', onClick: () => viewEvidence(row) }, { default: () => '证据' })
    ])
  }
]

function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleString('zh-CN')
}

const pendingRenewals = computed(() =>
  renewalStore.renewals.filter(r => r.status === 'pending')
)

const metrics = computed(() => [
  { title: '待复核申请', value: pendingRenewals.value.length, icon: '⏳', color: '#faad14' },
  { title: '本周已批准', value: renewalStore.renewals.filter(r => r.status === 'approved').length, icon: '✓', color: '#52c41a' },
  { title: '本周已拒绝', value: renewalStore.renewals.filter(r => r.status === 'rejected').length, icon: '✗', color: '#ff4d4f' },
  { title: '自动续期', value: renewalStore.renewals.filter(r => r.source === 'auto').length, icon: '🤖', color: '#1890ff' }
])

function openReview(renewal: RenewalApplication) {
  selectedRenewal.value = renewal
  reviewComment.value = ''
  showReviewModal.value = true
}

function viewEvidence(renewal: RenewalApplication) {
  message.info(`查看证据: ${renewal.attachmentName}`)
}

async function approveRenewal() {
  if (!selectedRenewal.value) return

  await renewalStore.updateRenewal(selectedRenewal.value.id, {
    status: 'approved',
    reviewedBy: '当前用户',
    reviewedAt: new Date().toISOString(),
    reviewComment: reviewComment.value
  })

  message.success('续期申请已批准')
  showReviewModal.value = false
}

async function rejectRenewal() {
  if (!selectedRenewal.value) return

  await renewalStore.updateRenewal(selectedRenewal.value.id, {
    status: 'rejected',
    reviewedBy: '当前用户',
    reviewedAt: new Date().toISOString(),
    reviewComment: reviewComment.value
  })

  message.warning('续期申请已拒绝')
  showReviewModal.value = false
}

function handleBatchApprove() {
  selectedRowKeys.value.forEach(id => {
    renewalStore.updateRenewal(id, {
      status: 'approved',
      reviewedBy: '当前用户',
      reviewedAt: new Date().toISOString()
    })
  })
  message.success(`已批准 ${selectedRowKeys.value.length} 个申请`)
  selectedRowKeys.value = []
}

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      renewalStore.fetchRenewals(),
      credentialStore.fetchCredentials()
    ])
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="renewal-review-view">
    <div class="page-header">
      <h2 class="page-title">复核续期理由复核面板</h2>
      <p class="page-subtitle">复核续期申请理由，批准或拒绝续期</p>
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
          <span>续期申请列表</span>
          <NSelect
            :options="statusOptions"
            placeholder="筛选状态"
            clearable
            style="width: 160px"
          />
        </div>
      </template>

      <div v-if="pendingRenewals.length > 0" class="batch-action">
        <NAlert type="info" :title="`有 ${pendingRenewals.length} 个待复核申请`">
          <template #icon>
            <span>⏳</span>
          </template>
          <NButton type="primary" size="small" @click="handleBatchApprove" :disabled="selectedRowKeys.length === 0">
            批量批准 ({{ selectedRowKeys.length }})
          </NButton>
        </NAlert>
      </div>

      <NDataTable
        v-model:selected-row-keys="selectedRowKeys"
        :columns="columns"
        :data="renewalStore.renewals"
        :loading="loading"
        :pagination="{ pageSize: 10 }"
        :scroll-x="1400"
        :row-key="(row) => row.id"
        size="small"
      />
    </NCard>

    <NModal
      v-model:show="showReviewModal"
      preset="card"
      title="复核续期申请"
      style="width: 640px"
    >
      <template v-if="selectedRenewal">
        <NAlert type="info" style="margin-bottom: 16px">
          <template #icon>📋</template>
          <div>
            <strong>证据编号:</strong> {{ selectedRenewal.evidenceId }}<br>
            <strong>来源:</strong> {{ selectedRenewal.source }}<br>
            <strong>采集时间:</strong> {{ formatDate(selectedRenewal.collectedAt) }}
          </div>
        </NAlert>

        <NForm label-placement="left" label-width="80">
          <NFormItem label="摘要">
            <NInput :value="selectedRenewal.summary" readonly type="textarea" :rows="2" />
          </NFormItem>
          <NFormItem label="附件">
            <NTag>{{ selectedRenewal.attachmentName }}</NTag>
          </NFormItem>
          <NFormItem label="续期理由">
            <NInput v-model:value="reviewComment" type="textarea" placeholder="输入复核意见" :rows="3" />
          </NFormItem>
        </NForm>
      </template>

      <template #footer>
        <NSpace justify="end">
          <NButton @click="showReviewModal = false">取消</NButton>
          <NButton type="error" @click="rejectRenewal">拒绝</NButton>
          <NButton type="primary" @click="approveRenewal">批准</NButton>
        </NSpace>
      </template>
    </NModal>
  </div>
</template>

<style scoped>
.renewal-review-view {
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

.batch-action {
  margin-bottom: 16px;
}
</style>
