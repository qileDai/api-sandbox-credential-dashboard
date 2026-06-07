<script setup lang="ts">
import { computed } from 'vue'
import { NButton, NDropdown, NPopconfirm, NBadge } from 'naive-ui'
import type { DropdownOption } from 'naive-ui'
import type { UIBatchOperation } from '@/types/ui'

interface Props {
  selectedCount: number
  operations: UIBatchOperation[]
  loading?: boolean
  maxBatchSize?: number
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
  maxBatchSize: 100
})

const emit = defineEmits<{
  'execute': [type: string]
  'clear': []
}>()

const batchActions = [
  { label: '批量审核通过', key: 'approve', icon: '✓' },
  { label: '批量拒绝', key: 'reject', icon: '✗' },
  { label: '批量挂起', key: 'suspend', icon: '⏸' },
  { label: '批量导出', key: 'export', icon: '📤' },
  { label: '批量删除', key: 'delete', icon: '🗑', danger: true }
]

const hasSelection = computed(() => props.selectedCount > 0)
const isOverLimit = computed(() => props.selectedCount > props.maxBatchSize)

const dropdownOptions = computed<DropdownOption[]>(() => {
  return batchActions.map(action => ({
    label: action.label,
    key: action.key,
    disabled: action.key === 'delete' ? false : !hasSelection.value
  }))
})

function handleSelect(key: string) {
  if (hasSelection.value && !isOverLimit.value) {
    emit('execute', key)
  }
}

function handleClear() {
  emit('clear')
}

const statusSummary = computed(() => {
  const pending = props.operations.filter(op => op.status === 'pending').length
  const processing = props.operations.filter(op => op.status === 'processing').length
  const completed = props.operations.filter(op => op.status === 'completed').length
  const failed = props.operations.filter(op => op.status === 'failed').length
  return { pending, processing, completed, failed }
})
</script>

<template>
  <div class="batch-action-toolbar">
    <div class="toolbar-left">
      <NBadge v-if="hasSelection" :value="selectedCount" :max="999">
        <NButton size="small" @click="handleClear">
          已选择 {{ selectedCount }} 项
        </NButton>
      </NBadge>
      <span v-else class="selection-hint">请选择要操作的数据</span>

      <NBadge v-if="isOverLimit" type="warning" value="超限" />
    </div>

    <div class="toolbar-center">
      <div v-if="operations.length > 0" class="operation-status">
        <span v-if="statusSummary.pending > 0" class="status-item pending">
          待处理: {{ statusSummary.pending }}
        </span>
        <span v-if="statusSummary.processing > 0" class="status-item processing">
          处理中: {{ statusSummary.processing }}
        </span>
        <span v-if="statusSummary.completed > 0" class="status-item completed">
          已完成: {{ statusSummary.completed }}
        </span>
        <span v-if="statusSummary.failed > 0" class="status-item failed">
          失败: {{ statusSummary.failed }}
        </span>
      </div>
    </div>

    <div class="toolbar-right">
      <NDropdown
        :options="dropdownOptions"
        @select="handleSelect"
        trigger="click"
      >
        <NButton
          type="primary"
          size="small"
          :disabled="!hasSelection || isOverLimit"
          :loading="loading"
        >
          批量操作
        </NButton>
      </NDropdown>

      <NPopconfirm
        v-if="hasSelection"
        @positive-click="handleClear"
      >
        <template #trigger>
          <NButton size="small">清除选择</NButton>
        </template>
        确定清除所有选择?
      </NPopconfirm>
    </div>
  </div>
</template>

<style scoped>
.batch-action-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #f0f0f0;
  gap: 16px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: 12px;
}

.selection-hint {
  color: #8c8c8c;
  font-size: 13px;
}

.toolbar-center {
  flex: 1;
  display: flex;
  justify-content: center;
}

.operation-status {
  display: flex;
  gap: 12px;
}

.status-item {
  font-size: 12px;
  padding: 2px 8px;
  border-radius: 4px;
}

.status-item.pending {
  background: #e6f7ff;
  color: #1890ff;
}

.status-item.processing {
  background: #fff7e6;
  color: #fa8c16;
}

.status-item.completed {
  background: #f6ffed;
  color: #52c41a;
}

.status-item.failed {
  background: #fff1f0;
  color: #ff4d4f;
}

.toolbar-right {
  display: flex;
  gap: 8px;
}
</style>
