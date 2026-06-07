<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { NCard, NButton, NSpace, NAlert, useMessage } from 'naive-ui'
import { useRuleConfigStore } from '@/stores/ruleConfigStore'
import { useCredentialStore } from '@/stores/credentialStore'
import RuleBuilder from '@/components/RuleBuilder.vue'
import MetricCard from '@/components/MetricCard.vue'
import ImportPreviewTable from '@/components/ImportPreviewTable.vue'

const ruleStore = useRuleConfigStore()
const credentialStore = useCredentialStore()
const message = useMessage()

const loading = ref(false)
const showImportPreview = ref(false)
const importData = ref<any[]>([])

const fields = [
  { key: 'usageRate', label: '使用率', type: 'number' },
  { key: 'renewalApprovalRate', label: '续期通过率', type: 'number' },
  { key: 'abnormalCallCount', label: '异常调用次数', type: 'number' },
  { key: 'severityScore', label: '严重度评分', type: 'number' },
  { key: 'historicalFrequency', label: '历史频次', type: 'number' },
  { key: 'processingDeadlineHours', label: '处理时限', type: 'number' },
  { key: 'evidenceCompleteness', label: '证据完整度', type: 'number' }
]

const metrics = computed(() => [
  { title: '配置规则数', value: ruleStore.ruleConfigs.length, icon: '🎛️', color: '#1890ff' },
  { title: '活跃规则', value: ruleStore.ruleConfigs.filter(r => r.status === 'active').length, icon: '✓', color: '#52c41a' },
  { title: '导入批次', value: ruleStore.ruleConfigs.filter(r => r.importSource).length, icon: '📥', color: '#722ed1' },
  { title: '快照版本', value: [...new Set(ruleStore.ruleConfigs.map(r => r.snapshotVersion))].length, icon: '📸', color: '#fa8c16' }
])

function handleSaveRules(rules: any[]) {
  rules.forEach(rule => {
    const existing = ruleStore.ruleConfigs.find(r => r.id === rule.id)
    if (existing) {
      ruleStore.updateRuleConfig(rule.id, rule)
    } else {
      ruleStore.createRuleConfig({
        name: rule.name,
        description: rule.description,
        status: 'draft',
        weights: {
          usageRate: 0.2,
          renewalApprovalRate: 0.15,
          abnormalCallCount: 0.2,
          severityScore: 0.15,
          historicalFrequency: 0.1,
          processingDeadlineHours: 0.1,
          evidenceCompleteness: 0.1
        },
        snapshotVersion: '1.0.0'
      })
    }
  })
  message.success('规则保存成功')
}

function handleImportConfirm(validRows: any[]) {
  validRows.forEach(row => {
    ruleStore.createRuleConfig({
      name: row.name,
      description: row.description || '',
      status: 'active',
      weights: row.weights || {
        usageRate: 0.2,
        renewalApprovalRate: 0.15,
        abnormalCallCount: 0.2,
        severityScore: 0.15,
        historicalFrequency: 0.1,
        processingDeadlineHours: 0.1,
        evidenceCompleteness: 0.1
      },
      snapshotVersion: row.version || '1.0.0',
      importSource: 'csv_import',
      importResult: {
        totalRows: validRows.length,
        successRows: validRows.length,
        failedRows: 0,
        errors: []
      }
    })
  })
  message.success(`成功导入 ${validRows.length} 条规则`)
  showImportPreview.value = false
}

function exportRules() {
  const rules = ruleStore.ruleConfigs.map(r => ({
    name: r.name,
    description: r.description,
    weights: r.weights,
    version: r.snapshotVersion
  }))

  const csv = ['name,description,weights,version']
  rules.forEach(r => {
    csv.push(`"${r.name}","${r.description}","${JSON.stringify(r.weights)}","${r.version}"`)
  })

  const blob = new Blob([csv.join('\n')], { type: 'text/csv' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `rule_config_${Date.now()}.csv`
  a.click()
  URL.revokeObjectURL(url)

  message.success('规则导出成功')
}

onMounted(async () => {
  loading.value = true
  try {
    await Promise.all([
      ruleStore.fetchRuleConfigs(),
      credentialStore.fetchCredentials()
    ])
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="rule-config-view">
    <div class="page-header">
      <h2 class="page-title">规则配置</h2>
      <p class="page-subtitle">配置凭证优先级计算规则，支持导入导出</p>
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
          <span>计算权重配置</span>
          <NSpace>
            <NButton @click="exportRules">导出规则</NButton>
          </NSpace>
        </div>
      </template>

      <NAlert type="info" style="margin-bottom: 16px">
        <template #icon>💡</template>
        配置凭证优先级计算的各项权重，权重总和应为 1.0。修改后系统会自动重新计算所有凭证的优先级评分。
      </NAlert>

      <RuleBuilder
        :fields="fields"
        :model-value="[]"
        @save="handleSaveRules"
      />
    </NCard>

    <NCard title="当前配置快照" style="margin-top: 16px">
      <div class="snapshot-list">
        <div
          v-for="config in ruleStore.ruleConfigs"
          :key="config.id"
          class="snapshot-item"
        >
          <div class="snapshot-header">
            <strong>{{ config.name }}</strong>
            <span class="version">v{{ config.snapshotVersion }}</span>
          </div>
          <div class="snapshot-description">{{ config.description }}</div>
          <div class="snapshot-weights">
            <span v-for="(value, key) in config.weights" :key="key" class="weight-tag">
              {{ key }}: {{ value }}
            </span>
          </div>
        </div>
      </div>
    </NCard>

    <NModal
      v-model:show="showImportPreview"
      preset="card"
      title="导入预检"
      style="width: 800px"
    >
      <ImportPreviewTable
        :rows="importData"
        @confirm="handleImportConfirm"
        @cancel="showImportPreview = false"
      />
    </NModal>
  </div>
</template>

<style scoped>
.rule-config-view {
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

.snapshot-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.snapshot-item {
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
}

.snapshot-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
}

.version {
  font-size: 12px;
  color: #8c8c8c;
  background: #e6e6e6;
  padding: 2px 8px;
  border-radius: 4px;
}

.snapshot-description {
  font-size: 13px;
  color: #595959;
  margin-bottom: 12px;
}

.snapshot-weights {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.weight-tag {
  font-size: 11px;
  padding: 4px 8px;
  background: white;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  color: #262626;
}
</style>
