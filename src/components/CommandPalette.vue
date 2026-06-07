<script setup lang="ts">
import { ref, computed, watch, onMounted, onUnmounted } from 'vue'
import { NInput, NScrollbar } from 'naive-ui'

interface CommandItem {
  id: string
  title: string
  description?: string
  shortcut?: string[]
  category: string
  action: () => void
  icon?: string
}

interface Props {
  visible: boolean
  commands: CommandItem[]
  placeholder?: string
}

const props = withDefaults(defineProps<Props>(), {
  placeholder: '输入命令或搜索...'
})

const emit = defineEmits<{
  'update:visible': [visible: boolean]
  'execute': [command: CommandItem]
}>()

const searchText = ref('')
const selectedIndex = ref(0)
const inputRef = ref<HTMLInputElement | null>(null)

const filteredCommands = computed(() => {
  if (!searchText.value) return props.commands
  const search = searchText.value.toLowerCase()
  return props.commands.filter(cmd =>
    cmd.title.toLowerCase().includes(search) ||
    cmd.description?.toLowerCase().includes(search) ||
    cmd.category.toLowerCase().includes(search)
  )
})

const groupedCommands = computed(() => {
  const groups: Record<string, CommandItem[]> = {}
  filteredCommands.value.forEach(cmd => {
    if (!groups[cmd.category]) {
      groups[cmd.category] = []
    }
    groups[cmd.category].push(cmd)
  })
  return groups
})

watch(() => props.visible, (val) => {
  if (val) {
    searchText.value = ''
    selectedIndex.value = 0
    setTimeout(() => inputRef.value?.focus(), 100)
  }
})

watch(searchText, () => {
  selectedIndex.value = 0
})

function handleKeyDown(e: KeyboardEvent) {
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    selectedIndex.value = Math.min(selectedIndex.value + 1, filteredCommands.value.length - 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    selectedIndex.value = Math.max(selectedIndex.value - 1, 0)
  } else if (e.key === 'Enter') {
    e.preventDefault()
    executeSelected()
  } else if (e.key === 'Escape') {
    close()
  }
}

function executeSelected() {
  const cmd = filteredCommands.value[selectedIndex.value]
  if (cmd) {
    executeCommand(cmd)
  }
}

function executeCommand(cmd: CommandItem) {
  cmd.action()
  emit('execute', cmd)
  close()
}

function close() {
  searchText.value = ''
  emit('update:visible', false)
}

function handleGlobalKeydown(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
    e.preventDefault()
    emit('update:visible', !props.visible)
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleGlobalKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleGlobalKeydown)
})
</script>

<template>
  <Teleport to="body">
    <Transition name="palette">
      <div v-if="visible" class="command-palette-overlay" @click.self="close">
        <div class="command-palette">
          <div class="palette-header">
            <NInput
              ref="inputRef"
              v-model="searchText"
              :placeholder="placeholder"
              size="large"
              @keydown="handleKeyDown"
            >
              <template #prefix>
                <span class="search-icon">⌘</span>
              </template>
            </NInput>
          </div>

          <NScrollbar class="palette-content">
            <div v-if="filteredCommands.length === 0" class="palette-empty">
              <span>没有找到匹配的命令</span>
            </div>

            <div v-else class="command-groups">
              <div
                v-for="(commands, category) in groupedCommands"
                :key="category"
                class="command-group"
              >
                <div class="group-header">{{ category }}</div>
                <div
                  v-for="cmd in commands"
                  :key="cmd.id"
                  class="command-item"
                  :class="{ selected: filteredCommands.indexOf(cmd) === selectedIndex }"
                  @click="executeCommand(cmd)"
                  @mouseenter="selectedIndex = filteredCommands.indexOf(cmd)"
                >
                  <span v-if="cmd.icon" class="command-icon">{{ cmd.icon }}</span>
                  <div class="command-info">
                    <span class="command-title">{{ cmd.title }}</span>
                    <span v-if="cmd.description" class="command-desc">{{ cmd.description }}</span>
                  </div>
                  <span v-if="cmd.shortcut" class="command-shortcut">
                    <kbd v-for="key in cmd.shortcut" :key="key">{{ key }}</kbd>
                  </span>
                </div>
              </div>
            </div>
          </NScrollbar>

          <div class="palette-footer">
            <span class="footer-hint">
              <kbd>↑↓</kbd> 导航
              <kbd>↵</kbd> 执行
              <kbd>esc</kbd> 关闭
            </span>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.command-palette-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  padding-top: 15vh;
  z-index: 9999;
}

.command-palette {
  width: 560px;
  max-width: 90vw;
  background: white;
  border-radius: 12px;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.25);
  overflow: hidden;
}

.palette-header {
  padding: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.search-icon {
  font-size: 16px;
  color: #8c8c8c;
}

.palette-content {
  max-height: 400px;
}

.palette-empty {
  padding: 48px;
  text-align: center;
  color: #8c8c8c;
}

.command-groups {
  padding: 8px;
}

.command-group {
  margin-bottom: 8px;
}

.group-header {
  padding: 8px 12px;
  font-size: 11px;
  font-weight: 600;
  color: #8c8c8c;
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.command-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.15s;
}

.command-item:hover,
.command-item.selected {
  background: #f5f5f5;
}

.command-item.selected {
  background: #e6f7ff;
}

.command-icon {
  font-size: 18px;
  width: 28px;
  text-align: center;
}

.command-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.command-title {
  font-size: 14px;
  font-weight: 500;
}

.command-desc {
  font-size: 12px;
  color: #8c8c8c;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.command-shortcut {
  display: flex;
  gap: 4px;
}

.command-shortcut kbd {
  padding: 2px 6px;
  font-size: 11px;
  font-family: inherit;
  background: #f5f5f5;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  color: #595959;
}

.palette-footer {
  padding: 12px 16px;
  border-top: 1px solid #f0f0f0;
  background: #fafafa;
}

.footer-hint {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #8c8c8c;
}

.footer-hint kbd {
  padding: 2px 6px;
  font-size: 11px;
  font-family: inherit;
  background: white;
  border: 1px solid #d9d9d9;
  border-radius: 4px;
  margin-right: 4px;
}

.palette-enter-active,
.palette-leave-active {
  transition: opacity 0.15s ease;
}

.palette-enter-from,
.palette-leave-to {
  opacity: 0;
}
</style>
