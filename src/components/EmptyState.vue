<script setup lang="ts">
import { computed } from 'vue'
import { NButton } from 'naive-ui'

interface Props {
  type?: 'no-data' | 'no-result' | 'error' | 'empty-batch' | 'empty-filter'
  title?: string
  description?: string
  actionText?: string
}

const props = withDefaults(defineProps<Props>(), {
  type: 'no-data'
})

const emit = defineEmits<{
  action: []
}>()

const configMap = {
  'no-data': {
    title: '暂无数据',
    description: '当前还没有任何数据，请稍后再试',
    icon: '📭',
    showAction: false
  },
  'no-result': {
    title: '搜索无结果',
    description: '没有找到匹配的数据，请尝试调整筛选条件',
    icon: '🔍',
    showAction: true
  },
  'error': {
    title: '加载失败',
    description: '数据加载出现问题，请检查网络连接后重试',
    icon: '❌',
    showAction: true
  },
  'empty-batch': {
    title: '未选中任何项',
    description: '请先选择要操作的数据项',
    icon: '📋',
    showAction: false
  },
  'empty-filter': {
    title: '筛选结果为空',
    description: '当前筛选条件下没有符合要求的数据',
    icon: '🔎',
    showAction: true
  }
}

const config = computed(() => configMap[props.type])

function handleAction() {
  emit('action')
}
</script>

<template>
  <div class="empty-state">
    <div class="empty-icon">{{ config.icon }}</div>
    <h3 class="empty-title">{{ title || config.title }}</h3>
    <p class="empty-description">{{ description || config.description }}</p>
    <NButton
      v-if="config.showAction && actionText"
      type="primary"
      @click="handleAction"
    >
      {{ actionText }}
    </NButton>
    <slot></slot>
  </div>
</template>

<style scoped>
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48px 24px;
  text-align: center;
  min-height: 300px;
}

.empty-icon {
  font-size: 64px;
  margin-bottom: 16px;
  opacity: 0.8;
}

.empty-title {
  font-size: 18px;
  font-weight: 600;
  color: #262626;
  margin: 0 0 8px 0;
}

.empty-description {
  font-size: 14px;
  color: #8c8c8c;
  margin: 0 0 20px 0;
  max-width: 300px;
}
</style>
