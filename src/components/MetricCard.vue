<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  title: string
  value: string | number
  suffix?: string
  trend?: {
    value: number
    direction: 'up' | 'down' | 'neutral'
  }
  icon?: string
  color?: string
  loading?: boolean
  description?: string
}

const props = withDefaults(defineProps<Props>(), {
  suffix: '',
  loading: false,
  color: '#1890ff'
})

const trendColor = computed(() => {
  if (!props.trend) return ''
  if (props.trend.direction === 'up') return '#52c41a'
  if (props.trend.direction === 'down') return '#ff4d4f'
  return '#8c8c8c'
})

const trendIcon = computed(() => {
  if (!props.trend) return ''
  if (props.trend.direction === 'up') return '↑'
  if (props.trend.direction === 'down') return '↓'
  return '→'
})
</script>

<template>
  <div class="metric-card">
    <div class="metric-header">
      <span class="metric-title">{{ title }}</span>
      <span v-if="icon" class="metric-icon" :style="{ backgroundColor: color + '15', color: color }">
        {{ icon }}
      </span>
    </div>
    <div class="metric-body">
      <span v-if="loading" class="metric-loading">--</span>
      <span v-else class="metric-value" :style="{ color }">
        {{ value }}{{ suffix }}
      </span>
      <span v-if="trend && !loading" class="metric-trend" :style="{ color: trendColor }">
        {{ trendIcon }}{{ Math.abs(trend.value) }}%
      </span>
    </div>
    <div v-if="description" class="metric-description">{{ description }}</div>
  </div>
</template>

<style scoped>
.metric-card {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  transition: box-shadow 0.2s, transform 0.2s;
}

.metric-card:hover {
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
  transform: translateY(-2px);
}

.metric-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 12px;
}

.metric-title {
  font-size: 14px;
  color: #8c8c8c;
  font-weight: 500;
}

.metric-icon {
  width: 32px;
  height: 32px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.metric-body {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.metric-value {
  font-size: 28px;
  font-weight: 600;
  line-height: 1.2;
}

.metric-trend {
  font-size: 13px;
  font-weight: 500;
}

.metric-loading {
  font-size: 28px;
  color: #d9d9d9;
}

.metric-description {
  margin-top: 8px;
  font-size: 12px;
  color: #8c8c8c;
}
</style>
