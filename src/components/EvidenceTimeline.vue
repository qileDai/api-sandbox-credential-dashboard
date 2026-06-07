<script setup lang="ts">
import { computed } from 'vue'
import { NTimeline, NTimelineItem, NTag, NButton } from 'naive-ui'
import type { TimelineEvent } from '@/types/index'

interface Props {
  events: TimelineEvent[]
  title?: string
  maxItems?: number
}

const props = withDefaults(defineProps<Props>(), {
  title: '证据时间线',
  maxItems: 50
})

const emit = defineEmits<{
  'item-click': [event: TimelineEvent]
}>()

const visibleEvents = computed(() => {
  return props.events.slice(0, props.maxItems)
})

const typeConfig: Record<string, { color: string; borderColor: string }> = {
  info: { color: '#1890ff', borderColor: '#1890ff' },
  warning: { color: '#faad14', borderColor: '#faad14' },
  error: { color: '#f5222d', borderColor: '#f5222d' },
  success: { color: '#52c41a', borderColor: '#52c41a' }
}

function getTypeConfig(type: string) {
  return typeConfig[type] || typeConfig.info
}

function formatTime(timestamp: string) {
  const date = new Date(timestamp)
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

function handleItemClick(event: TimelineEvent) {
  emit('item-click', event)
}
</script>

<template>
  <div class="evidence-timeline">
    <div class="timeline-header">
      <h4 class="timeline-title">{{ title }}</h4>
      <span class="timeline-count">{{ events.length }} 条记录</span>
    </div>

    <NTimeline v-if="visibleEvents.length > 0" class="timeline-content">
      <NTimelineItem
        v-for="event in visibleEvents"
        :key="event.id"
        :color="getTypeConfig(event.type).color"
        @click="handleItemClick(event)"
      >
        <template #header>
          <div class="event-header">
            <span class="event-title">{{ event.title }}</span>
            <NTag :color="getTypeConfig(event.type)" size="small" round>
              {{ event.type }}
            </NTag>
          </div>
        </template>

        <div class="event-content">
          <p v-if="event.description" class="event-description">
            {{ event.description }}
          </p>
          <div class="event-meta">
            <span class="event-time">{{ formatTime(event.timestamp) }}</span>
            <span v-if="event.operator" class="event-operator">
              操作人: {{ event.operator }}
            </span>
          </div>
          <div v-if="event.metadata" class="event-metadata">
            <template v-for="(value, key) in event.metadata" :key="key">
              <NTag v-if="typeof value === 'string' || typeof value === 'number'" size="small">
                {{ key }}: {{ value }}
              </NTag>
            </template>
          </div>
        </div>
      </NTimelineItem>
    </NTimeline>

    <div v-else class="timeline-empty">
      <span>暂无时间线数据</span>
    </div>

    <div v-if="events.length > maxItems" class="timeline-footer">
      <NButton text type="primary" size="small">
        查看更多 ({{ events.length - maxItems }})
      </NButton>
    </div>
  </div>
</template>

<style scoped>
.evidence-timeline {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.timeline-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
  padding-bottom: 12px;
  border-bottom: 1px solid #f0f0f0;
}

.timeline-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.timeline-count {
  font-size: 12px;
  color: #8c8c8c;
}

.timeline-content {
  max-height: 400px;
  overflow-y: auto;
}

.event-header {
  display: flex;
  align-items: center;
  gap: 8px;
}

.event-title {
  font-weight: 600;
  font-size: 14px;
}

.event-content {
  padding-left: 4px;
}

.event-description {
  margin: 8px 0;
  font-size: 13px;
  color: #595959;
}

.event-meta {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #8c8c8c;
}

.event-metadata {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-top: 8px;
}

.timeline-empty {
  text-align: center;
  padding: 32px;
  color: #8c8c8c;
}

.timeline-footer {
  text-align: center;
  padding-top: 12px;
  border-top: 1px solid #f0f0f0;
}
</style>
