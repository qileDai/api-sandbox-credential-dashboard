<script setup lang="ts">
import { computed, onMounted, onUnmounted } from 'vue'
import { useVirtualList } from '@vueuse/core'

interface Props {
  items: Array<{ key: string; [key: string]: unknown }>
  height?: number
  itemHeight?: number
  showIndex?: boolean
  rowClass?: (row: Record<string, unknown>) => string
}

const props = withDefaults(defineProps<Props>(), {
  height: 400,
  itemHeight: 50,
  showIndex: true
})

const emit = defineEmits<{
  'item-click': [item: Record<string, unknown>]
  'item-dblclick': [item: Record<string, unknown>]
  'scroll-bottom': []
}>()

const listWithIndex = computed(() =>
  props.items.map((item, index) => ({ ...item, _index: index }))
)

const { list, containerProps, wrapperProps } = useVirtualList(
  listWithIndex,
  {
    itemHeight: props.itemHeight
  }
)

const isAtBottom = computed(() => {
  const el = (containerProps.ref as unknown) as HTMLElement | null
  if (!el) return false
  return el.scrollHeight - el.scrollTop - el.clientHeight < 50
})

function handleScroll() {
  if (isAtBottom.value) {
    emit('scroll-bottom')
  }
}

function handleItemClick(item: Record<string, unknown>) {
  emit('item-click', item)
}

function handleItemDblClick(item: Record<string, unknown>) {
  emit('item-dblclick', item)
}

onMounted(() => {
  const el = (containerProps.ref as unknown) as HTMLElement | null
  if (el) {
    el.addEventListener('scroll', handleScroll)
  }
})

onUnmounted(() => {
  const el = (containerProps.ref as unknown) as HTMLElement | null
  if (el) {
    el.removeEventListener('scroll', handleScroll)
  }
})
</script>

<template>
  <div
    class="virtualized-list"
    :style="{ height: `${height}px` }"
    v-bind="containerProps"
  >
    <div v-bind="wrapperProps">
      <div
        v-for="listItem in list"
        :key="listItem.data?.key ?? listItem.index"
        class="list-item"
        :class="rowClass ? rowClass(listItem.data as Record<string, unknown>) : ''"
        @click="handleItemClick(listItem.data as Record<string, unknown>)"
        @dblclick="handleItemDblClick(listItem.data as Record<string, unknown>)"
      >
        <span v-if="showIndex" class="item-index">{{ listItem.index + 1 }}</span>
        <slot name="item" :item="listItem.data" :index="listItem.index">
          <span class="item-content">{{ JSON.stringify(listItem.data).slice(0, 100) }}</span>
        </slot>
      </div>
    </div>
  </div>
</template>

<style scoped>
.virtualized-list {
  overflow-y: auto;
  background: white;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.list-item {
  display: flex;
  align-items: center;
  padding: 8px 12px;
  border-bottom: 1px solid #f0f0f0;
  cursor: pointer;
  transition: background-color 0.2s;
}

.list-item:hover {
  background-color: #f5f5f5;
}

.item-index {
  width: 40px;
  color: #8c8c8c;
  font-size: 12px;
  margin-right: 12px;
}

.item-content {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-size: 13px;
}
</style>
