<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { NCard, NGrid, NGi, NAlert } from 'naive-ui'
import { useCredentialStore } from '@/stores/credentialStore'
import { useRenewalStore } from '@/stores/renewalStore'
import { useExceptionStore } from '@/stores/exceptionStore'
import { calculatePriorityScore, calculateCredentialHealth } from '@/utils/calculations'
import ChartWidget from '@/components/ChartWidget.vue'
import MetricCard from '@/components/MetricCard.vue'
import type { CalculationResult } from '@/utils/calculations'

const credentialStore = useCredentialStore()
const renewalStore = useRenewalStore()
const exceptionStore = useExceptionStore()

const loading = ref(false)
const selectedCredentialId = ref<string | null>(null)

const metrics = computed(() => [
  { title: '平均使用率', value: avgUsageRate.value.toFixed(1) + '%', icon: '📊', color: '#1890ff' },
  { title: '续期通过率', value: renewalApprovalRate.value.toFixed(1) + '%', icon: '✓', color: '#52c41a' },
  { title: '异常调用次数', value: totalAbnormalCalls.value, icon: '🚨', color: '#ff4d4f' },
  { title: '健康凭证比例', value: healthyCredentialRatio.value.toFixed(1) + '%', icon: '💚', color: '#52c41a' }
])

const avgUsageRate = computed(() => {
  const credentials = credentialStore.credentials.filter(c => c.usageCount > 0)
  if (credentials.length === 0) return 0
  return credentials.reduce((sum, c) => sum + Math.min(c.usageCount / 1000 * 100, 100), 0) / credentials.length
})

const renewalApprovalRate = computed(() => {
  const renewals = renewalStore.renewals
  if (renewals.length === 0) return 0
  const approved = renewals.filter(r => r.status === 'approved').length
  return (approved / renewals.length) * 100
})

const totalAbnormalCalls = computed(() =>
  exceptionStore.exceptions.filter(e => e.status === 'open' || e.status === 'in_progress').length
)

const healthyCredentialRatio = computed(() => {
  const credentials = credentialStore.credentials
  if (credentials.length === 0) return 0

  const healthyCount = credentials.filter(c => {
    const health = calculateCredentialHealth({
      daysSinceLastUsed: c.lastUsedAt ? Math.floor((Date.now() - new Date(c.lastUsedAt).getTime()) / (1000 * 60 * 60 * 24)) : 999,
      currentUsageRate: c.usageCount / 100,
      renewalStatus: c.status,
      exceptionCount: 0,
      avgLatency: 200
    })
    return health.healthLevel === 'healthy'
  }).length

  return (healthyCount / credentials.length) * 100
})

const usageTrendData = computed(() => [
  { name: '1月', value: 65 },
  { name: '2月', value: 72 },
  { name: '3月', value: 68 },
  { name: '4月', value: 78 },
  { name: '5月', value: 82 }
])

const credentialDistribution = computed(() => [
  { name: '活跃', value: credentialStore.credentials.filter(c => c.status === 'active').length },
  { name: '暂停', value: credentialStore.credentials.filter(c => c.status === 'suspended').length },
  { name: '过期', value: credentialStore.credentials.filter(c => c.status === 'expired').length },
  { name: '待审核', value: credentialStore.credentials.filter(c => c.status === 'pending_review').length }
])

const heatmapData = computed(() => {
  const apps = ['支付服务', '认证服务', '短信服务', '存储服务', '地图服务']
  return apps.map(app => ({
    name: app,
    value: Math.floor(Math.random() * 100)
  }))
})

const calculationResult = computed<CalculationResult | null>(() => {
  if (!selectedCredentialId.value) return null

  const credential = credentialStore.credentials.find(c => c.id === selectedCredentialId.value)
  if (!credential) return null

  return calculatePriorityScore({
    usageRate: Math.min(credential.usageCount / 100 * 100, 100),
    renewalApprovalRate: renewalApprovalRate.value,
    abnormalCallCount: totalAbnormalCalls.value,
    severityScore: 50,
    historicalFrequency: 5,
    processingDeadlineHours: 48,
    evidenceCompleteness: 80
  })
})

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      credentialStore.fetchCredentials(),
      renewalStore.fetchRenewals(),
      exceptionStore.fetchExceptions()
    ])
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="usage-metrics-view">
    <div class="page-header">
      <h2 class="page-title">凭证使用率指标分析</h2>
      <p class="page-subtitle">分析凭证使用率、健康度和风险评分</p>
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
        <ChartWidget
          title="使用率趋势"
          type="line"
          :data="usageTrendData"
          :height="300"
        />
      </NGi>

      <NGi>
        <ChartWidget
          title="凭证状态分布"
          type="pie"
          :data="credentialDistribution"
          :height="300"
        />
      </NGi>

      <NGi :span="2">
        <ChartWidget
          title="应用使用热力图"
          type="bar"
          :data="heatmapData.slice(0, 10)"
          :height="300"
        />
      </NGi>
    </NGrid>

    <NCard title="优先级评分详情" style="margin-top: 16px">
      <NAlert v-if="!calculationResult" type="info">
        选择一个凭证查看详细的优先级评分计算过程
      </NAlert>

      <div v-else class="score-breakdown">
        <div class="score-header">
          <span class="score-value" :class="calculationResult.recommendation">
            {{ calculationResult.priorityScore }}
          </span>
          <span class="score-label">优先级评分</span>
          <NTag :type="calculationResult.recommendation === 'approve' ? 'success' : calculationResult.recommendation === 'reject' ? 'error' : 'warning'">
            {{ calculationResult.recommendation }}
          </NTag>
        </div>

        <div class="breakdown-list">
          <div
            v-for="item in calculationResult.breakdown"
            :key="item.factor"
            class="breakdown-item"
          >
            <div class="breakdown-header">
              <span class="factor-name">{{ item.factor }}</span>
              <span class="factor-value">{{ item.value.toFixed(2) }}</span>
            </div>
            <div class="progress-bar">
              <div class="progress-fill" :style="{ width: `${item.contribution}%` }"></div>
            </div>
            <div class="breakdown-explanation">{{ item.explanation }}</div>
          </div>
        </div>
      </div>
    </NCard>
  </div>
</template>

<style scoped>
.usage-metrics-view {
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

.score-breakdown {
  padding: 16px;
}

.score-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.score-value {
  font-size: 48px;
  font-weight: 700;
}

.score-value.approve {
  color: #52c41a;
}

.score-value.reject {
  color: #ff4d4f;
}

.score-value.review,
.score-value.suspend {
  color: #faad14;
}

.score-label {
  font-size: 18px;
  color: #595959;
  flex: 1;
}

.breakdown-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.breakdown-item {
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
}

.breakdown-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}

.factor-name {
  font-weight: 600;
  font-size: 14px;
}

.factor-value {
  font-weight: 600;
  font-size: 14px;
  color: #1890ff;
}

.progress-bar {
  height: 8px;
  background: #e6e6e6;
  border-radius: 4px;
  overflow: hidden;
  margin-bottom: 8px;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #1890ff, #52c41a);
  border-radius: 4px;
  transition: width 0.3s ease;
}

.breakdown-explanation {
  font-size: 12px;
  color: #8c8c8c;
}
</style>
