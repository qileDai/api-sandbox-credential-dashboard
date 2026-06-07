<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  status: string
  size?: 'small' | 'medium' | 'large'
  showDot?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  size: 'medium',
  showDot: true
})

const statusConfig: Record<string, { label: string; color: string; dotColor: string }> = {
  active: { label: '活跃', color: '#52c41a', dotColor: '#52c41a' },
  suspended: { label: '暂停', color: '#faad14', dotColor: '#faad14' },
  inactive: { label: '未激活', color: '#8c8c8c', dotColor: '#8c8c8c' },
  archived: { label: '已归档', color: '#d9d9d9', dotColor: '#d9d9d9' },
  pending_review: { label: '待审核', color: '#1890ff', dotColor: '#1890ff' },
  expired: { label: '已过期', color: '#ff4d4f', dotColor: '#ff4d4f' },
  revoked: { label: '已吊销', color: '#ff4d4f', dotColor: '#ff4d4f' },
  pending: { label: '待处理', color: '#1890ff', dotColor: '#1890ff' },
  pending_evidence: { label: '待补充证据', color: '#722ed1', dotColor: '#722ed1' },
  open: { label: '已开启', color: '#ff4d4f', dotColor: '#ff4d4f' },
  in_progress: { label: '处理中', color: '#1890ff', dotColor: '#1890ff' },
  resolved: { label: '已解决', color: '#52c41a', dotColor: '#52c41a' },
  closed: { label: '已关闭', color: '#8c8c8c', dotColor: '#8c8c8c' },
  approved: { label: '已批准', color: '#52c41a', dotColor: '#52c41a' },
  rejected: { label: '已拒绝', color: '#ff4d4f', dotColor: '#ff4d4f' },
  critical: { label: '严重', color: '#ff4d4f', dotColor: '#ff4d4f' },
  high: { label: '高', color: '#fa8c16', dotColor: '#fa8c16' },
  medium: { label: '中', color: '#faad14', dotColor: '#faad14' },
  low: { label: '低', color: '#52c41a', dotColor: '#52c41a' },
  info: { label: '信息', color: '#1890ff', dotColor: '#1890ff' },
  valid: { label: '有效', color: '#52c41a', dotColor: '#52c41a' },
  invalid: { label: '无效', color: '#ff4d4f', dotColor: '#ff4d4f' },
  warning: { label: '警告', color: '#faad14', dotColor: '#faad14' }
}

const config = computed(() => {
  return statusConfig[props.status] || { label: props.status, color: '#8c8c8c', dotColor: '#8c8c8c' }
})

const sizeClasses = computed(() => {
  const sizes = {
    small: 'status-badge-small',
    medium: 'status-badge-medium',
    large: 'status-badge-large'
  }
  return sizes[props.size]
})
</script>

<template>
  <span
    class="status-badge"
    :class="sizeClasses"
    :style="{
      '--badge-color': config.color,
      '--badge-dot-color': config.dotColor
    }"
  >
    <span v-if="showDot" class="status-dot"></span>
    <span class="status-label">{{ config.label }}</span>
  </span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 2px 8px;
  border-radius: 4px;
  background-color: color-mix(in srgb, var(--badge-color) 10%, transparent);
  border: 1px solid color-mix(in srgb, var(--badge-color) 30%, transparent);
  font-weight: 500;
  white-space: nowrap;
}

.status-badge-small {
  font-size: 12px;
  padding: 1px 6px;
}

.status-badge-medium {
  font-size: 13px;
}

.status-badge-large {
  font-size: 14px;
  padding: 4px 12px;
}

.status-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background-color: var(--badge-dot-color);
  flex-shrink: 0;
}

.status-label {
  color: var(--badge-color);
}
</style>
