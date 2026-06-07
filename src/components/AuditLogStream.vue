<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { NInput, NButton, NTag, NScrollbar } from 'naive-ui'
import type { TimelineEvent } from '@/types/index'

interface Props {
  events: TimelineEvent[]
  autoRefresh?: boolean
  refreshInterval?: number
  maxEvents?: number
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  autoRefresh: false,
  refreshInterval: 3000,
  maxEvents: 100,
  title: '审计日志流'
})

const emit = defineEmits<{
  'event-click': [event: TimelineEvent]
  'pause': []
  'resume': []
}>()

const isPaused = ref(false)
const filterText = ref('')
const scrollRef = ref<InstanceType<typeof NScrollbar> | null>(null)

const filteredEvents = computed(() => {
  if (!filterText.value) return props.events
  const search = filterText.value.toLowerCase()
  return props.events.filter(e =>
    e.title.toLowerCase().includes(search) ||
    e.description?.toLowerCase().includes(search) ||
    e.operator?.toLowerCase().includes(search)
  )
})

const visibleEvents = computed(() => {
  return filteredEvents.value.slice(0, props.maxEvents)
})

const typeConfig: Record<string, { color: string; bgColor: string }> = {
  info: { color: '#1890ff', bgColor: '#e6f7ff' },
  warning: { color: '#faad14', bgColor: '#fffbe6' },
  error: { color: '#f5222d', bgColor: '#fff1f0' },
  success: { color: '#52c41a', bgColor: '#f6ffed' }
}

function getTypeStyle(type: string) {
  return typeConfig[type] || typeConfig.info
}

function formatTime(timestamp: string) {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

function togglePause() {
  isPaused.value = !isPaused.value
  if (isPaused.value) {
    emit('pause')
  } else {
    emit('resume')
  }
}

function handleEventClick(event: TimelineEvent) {
  emit('event-click', event)
}

let refreshTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  if (props.autoRefresh && !isPaused.value) {
    refreshTimer = setInterval(() => {
      if (!isPaused.value) {
        // In real app, this would fetch new events
      }
    }, props.refreshInterval)
  }
})

onUnmounted(() => {
  if (refreshTimer) {
    clearInterval(refreshTimer)
  }
})
</script>

<template>
  <div class="audit-log-stream">
    <div class="stream-header">
      <h4 class="stream-title">{{ title }}</h4>
      <div class="header-controls">
        <NInput
          v-model="filterText"
          placeholder="搜索日志..."
          size="small"
          clearable
          style="width: 180px"
        />
        <NTag v-if="isPaused" type="warning" size="small">已暂停</NTag>
        <NButton
          size="small"
          :type="isPaused ? 'primary' : 'default'"
          @click="togglePause"
        >
          {{ isPaused ? '恢复' : '暂停' }}
        </NButton>
      </div>
    </div>

    <NScrollbar ref="scrollRef" class="stream-content">
      <div class="events-container">
        <TransitionGroup name="event">
          <div
            v-for="event in visibleEvents"
            :key="event.id"
            class="event-item"
            @click="handleEventClick(event)"
          >
            <span class="event-time">{{ formatTime(event.timestamp) }}</span>
            <span
              class="event-type-dot"
              :style="{ backgroundColor: getTypeStyle(event.type).color }"
            ></span>
            <div class="event-body">
              <span class="event-title">{{ event.title }}</span>
              <span v-if="event.operator" class="event-operator">{{ event.operator }}</span>
            </div>
            <NTag
              :color="{ color: getTypeStyle(event.type).color, borderColor: getTypeStyle(event.type).color, textColor: 'white' }"
              size="small"
            >
              {{ event.type }}
            </NTag>
          </div>
        </TransitionGroup>

        <div v-if="visibleEvents.length === 0" class="stream-empty">
          <span>暂无日志记录</span>
        </div>
      </div>
    </NScrollbar>

    <div class="stream-footer">
      <span class="event-count">共 {{ filteredEvents.length }} 条记录</span>
      <span v-if="filteredEvents.length > maxEvents" class="event-truncated">
        (显示前 {{ maxEvents }} 条)
      </span>
    </div>
  </div>
</template>

<style scoped>
.audit-log-stream {
  background: white;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.stream-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  border-bottom: 1px solid #f0f0f0;
}

.stream-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.stream-content {
  flex: 1;
  max-height: 400px;
  min-height: 200px;
}

.events-container {
  padding: 8px 0;
}

.event-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 16px;
  cursor: pointer;
  transition: background-color 0.15s;
}

.event-item:hover {
  background: #fafafa;
}

.event-time {
  font-size: 11px;
  color: #8c8c8c;
  font-family: monospace;
  flex-shrink: 0;
  width: 70px;
}

.event-type-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  flex-shrink: 0;
}

.event-body {
  flex: 1;
  display: flex;
  gap: 8px;
  min-width: 0;
}

.event-title {
  font-size: 13px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.event-operator {
  font-size: 12px;
  color: #8c8c8c;
  flex-shrink: 0;
}

.stream-empty {
  text-align: center;
  padding: 32px;
  color: #8c8c8c;
}

.stream-footer {
  padding: 8px 16px;
  border-top: 1px solid #f0f0f0;
  font-size: 12px;
  color: #8c8c8c;
}

.event-enter-active,
.event-leave-active {
  transition: all 0.3s ease;
}

.event-enter-from {
  opacity: 0;
  transform: translateY(-10px);
}

.event-leave-to {
  opacity: 0;
  transform: translateX(10px);
}
</style>
