<script setup lang="ts">
import { NModal, NCard, NButton, NSpace } from 'naive-ui'

interface ShortcutItem {
  keys: string[]
  description: string
  category: string
}

interface Props {
  visible: boolean
}

defineProps<Props>()

const emit = defineEmits<{
  'update:visible': [visible: boolean]
}>()

const shortcuts: ShortcutItem[] = [
  { keys: ['⌘', 'K'], description: '打开命令面板', category: '全局' },
  { keys: ['⌘', '↵'], description: '执行选中操作', category: '全局' },
  { keys: ['Esc'], description: '关闭弹窗/取消', category: '全局' },
  { keys: ['⌘', 'S'], description: '保存当前编辑', category: '全局' },
  { keys: ['⌘', 'Z'], description: '撤销', category: '编辑' },
  { keys: ['⌘', '⇧', 'Z'], description: '重做', category: '编辑' },
  { keys: ['⌘', 'C'], description: '复制', category: '编辑' },
  { keys: ['⌘', 'V'], description: '粘贴', category: '编辑' },
  { keys: ['↑', '↓'], description: '导航列表', category: '导航' },
  { keys: ['↵'], description: '确认/进入', category: '导航' },
  { keys: ['⌘', '↑'], description: '滚动到顶部', category: '导航' },
  { keys: ['⌘', '↓'], description: '滚动到底部', category: '导航' },
  { keys: ['⌘', 'F'], description: '搜索', category: '搜索' },
  { keys: ['⌘', '⇧', 'F'], description: '高级搜索', category: '搜索' },
  { keys: ['?'], description: '显示快捷键帮助', category: '帮助' }
]

const groupedShortcuts = shortcuts.reduce((acc, item) => {
  if (!acc[item.category]) {
    acc[item.category] = []
  }
  acc[item.category].push(item)
  return acc
}, {} as Record<string, ShortcutItem[]>)

function close() {
  emit('update:visible', false)
}
</script>

<template>
  <NModal
    :show="visible"
    :mask-closable="true"
    @update:show="(val) => emit('update:visible', val)"
  >
    <NCard
      title="键盘快捷键"
      :bordered="false"
      style="width: 600px; max-width: 90vw;"
      :closable="true"
      @close="close"
    >
      <div class="shortcuts-container">
        <div
          v-for="(items, category) in groupedShortcuts"
          :key="category"
          class="shortcut-group"
        >
          <h4 class="group-title">{{ category }}</h4>
          <div class="shortcut-list">
            <div
              v-for="item in items"
              :key="item.description"
              class="shortcut-item"
            >
              <span class="shortcut-keys">
                <kbd v-for="key in item.keys" :key="key">{{ key }}</kbd>
              </span>
              <span class="shortcut-desc">{{ item.description }}</span>
            </div>
          </div>
        </div>
      </div>

      <template #footer>
        <NSpace justify="end">
          <NButton @click="close">关闭</NButton>
        </NSpace>
      </template>
    </NCard>
  </NModal>
</template>

<style scoped>
.shortcuts-container {
  display: grid;
  gap: 24px;
}

.shortcut-group {
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.shortcut-group:last-child {
  border-bottom: none;
}

.group-title {
  margin: 0 0 12px 0;
  font-size: 13px;
  font-weight: 600;
  color: #262626;
}

.shortcut-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.shortcut-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 0;
}

.shortcut-keys {
  display: flex;
  gap: 4px;
}

.shortcut-keys kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 24px;
  padding: 0 8px;
  font-size: 12px;
  font-family: inherit;
  background: #f5f5f5;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  color: #262626;
}

.shortcut-desc {
  font-size: 13px;
  color: #595959;
}
</style>
