<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { NDrawer, NDrawerContent, NTag, NButton, NEmpty, NSpin } from 'naive-ui'
import type { DetailDrawerState } from '@/types/ui'

interface Props {
  visible: boolean
  state: DetailDrawerState
  loading?: boolean
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:visible': [visible: boolean]
  'edit': [id: string]
  'close': []
}>()

const internalVisible = ref(props.visible)

watch(() => props.visible, (val) => {
  internalVisible.value = val
})

watch(internalVisible, (val) => {
  emit('update:visible', val)
})

const drawerTitle = computed(() => {
  const titles: Record<string, string> = {
    sandboxApp: '沙箱应用详情',
    credential: '测试凭证详情',
    callSample: '调用样例详情',
    exception: '异常记录详情',
    renewal: '续期申请详情',
    abnormalCall: '异常调用详情',
    developerNote: '开发者备注详情',
    ruleConfig: '规则配置详情'
  }
  if (!props.state.type) return '详情'
  return titles[props.state.type] || '详情'
})

function handleClose() {
  internalVisible.value = false
  emit('close')
}

function handleEdit() {
  if (props.state.id) {
    emit('edit', props.state.id)
  }
}
</script>

<template>
  <NDrawer
    v-model:show="internalVisible"
    :width="560"
    placement="right"
    @update:show="(val) => emit('update:visible', val)"
  >
    <NDrawerContent :title="drawerTitle" closable>
      <template #header>
        <div class="drawer-header">
          <span>{{ drawerTitle }}</span>
          <NTag v-if="state.mode" type="info" size="small">
            {{ state.mode === 'edit' ? '编辑模式' : '查看模式' }}
          </NTag>
        </div>
      </template>

      <NSpin v-if="loading" />
      <NEmpty v-else-if="!state.id" description="未指定详情ID" />

      <div v-else class="detail-content">
        <slot name="default" :id="state.id" :type="state.type" :mode="state.mode"></slot>
      </div>

      <template #footer>
        <div class="drawer-footer">
          <NButton @click="handleClose">关闭</NButton>
          <NButton
            v-if="state.mode === 'view'"
            type="primary"
            @click="handleEdit"
          >
            编辑
          </NButton>
        </div>
      </template>
    </NDrawerContent>
  </NDrawer>
</template>

<style scoped>
.drawer-header {
  display: flex;
  align-items: center;
  gap: 12px;
}

.detail-content {
  padding: 16px 0;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}
</style>
