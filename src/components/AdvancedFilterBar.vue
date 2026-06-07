<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { NInput, NInputNumber, NSelect, NButton, NTag, NPopconfirm } from 'naive-ui'
import type { FilterCondition } from '@/types/ui'

interface Props {
  modelValue: FilterCondition[]
  fields: Array<{
    key: string
    label: string
    type: 'text' | 'select' | 'date' | 'number'
    options?: Array<{ label: string; value: string | number }>
  }>
  maxConditions?: number
}

const props = withDefaults(defineProps<Props>(), {
  maxConditions: 10
})

const emit = defineEmits<{
  'update:modelValue': [conditions: FilterCondition[]]
  'search': []
  'reset': []
}>()

const conditions = ref<FilterCondition[]>([...props.modelValue])

const operatorOptions = [
  { label: '等于', value: 'eq' },
  { label: '不等于', value: 'ne' },
  { label: '大于', value: 'gt' },
  { label: '小于', value: 'lt' },
  { label: '大于等于', value: 'gte' },
  { label: '小于等于', value: 'lte' },
  { label: '包含', value: 'contains' },
  { label: '在...中', value: 'in' }
]

watch(conditions, (newConditions) => {
  emit('update:modelValue', newConditions)
}, { deep: true })

function addCondition() {
  if (conditions.value.length < props.maxConditions) {
    conditions.value.push({
      field: props.fields[0]?.key || '',
      operator: 'eq',
      value: ''
    })
  }
}

function removeCondition(index: number) {
  conditions.value.splice(index, 1)
}

function clearAll() {
  conditions.value = []
  emit('reset')
}

function getFieldType(fieldKey: string) {
  return props.fields.find(f => f.key === fieldKey)?.type || 'text'
}

function handleSearch() {
  emit('search')
}

const hasConditions = computed(() => conditions.value.length > 0)
</script>

<template>
  <div class="advanced-filter-bar">
    <div class="filter-header">
      <span class="filter-title">高级筛选</span>
      <div class="filter-actions">
        <NButton
          v-if="hasConditions"
          text
          type="warning"
          size="small"
          @click="clearAll"
        >
          清除全部
        </NButton>
        <NButton
          type="primary"
          size="small"
          :disabled="!hasConditions"
          @click="handleSearch"
        >
          应用筛选
        </NButton>
      </div>
    </div>

    <div class="filter-conditions">
      <div
        v-for="(condition, index) in conditions"
        :key="index"
        class="filter-row"
      >
        <NSelect
          v-model="condition.field"
          :options="fields.map(f => ({ label: f.label, value: f.key }))"
          placeholder="选择字段"
          size="small"
          style="width: 140px"
        />
        <NSelect
          v-model="condition.operator"
          :options="operatorOptions"
          placeholder="运算符"
          size="small"
          style="width: 100px"
        />
        <NInput
          v-if="getFieldType(condition.field) === 'text'"
          :value="condition.value as string"
          @update:value="condition.value = $event"
          placeholder="输入值"
          size="small"
          style="width: 180px"
        />
        <NSelect
          v-else-if="getFieldType(condition.field) === 'select'"
          v-model="condition.value"
          :options="fields.find(f => f.key === condition.field)?.options || []"
          placeholder="选择值"
          size="small"
          style="width: 180px"
        />
        <NInputNumber
          v-else-if="getFieldType(condition.field) === 'number'"
          :value="Number(condition.value) || null"
          @update:value="condition.value = $event"
          placeholder="输入数值"
          size="small"
          style="width: 180px"
        />
        <NInput
          v-else
          :value="condition.value as string"
          @update:value="condition.value = $event"
          placeholder="输入值"
          size="small"
          style="width: 180px"
        />

        <NTag v-if="condition.label" size="small" closable @close="removeCondition(index)">
          {{ condition.label }}
        </NTag>

        <NPopconfirm
          v-if="conditions.length > 1"
          @positive-click="removeCondition(index)"
        >
          <template #trigger>
            <NButton text type="error" size="small">删除</NButton>
          </template>
          确定删除此条件?
        </NPopconfirm>
      </div>
    </div>

    <div class="filter-footer">
      <NButton
        v-if="conditions.length < maxConditions"
        size="small"
        dashed
        @click="addCondition"
      >
        + 添加条件
      </NButton>
      <span v-if="conditions.length >= maxConditions" class="max-hint">
        已达到最大条件数 ({{ maxConditions }})
      </span>
    </div>
  </div>
</template>

<style scoped>
.advanced-filter-bar {
  background: #fafafa;
  border-radius: 8px;
  padding: 16px;
  border: 1px solid #f0f0f0;
}

.filter-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.filter-title {
  font-weight: 600;
  font-size: 14px;
  color: #262626;
}

.filter-actions {
  display: flex;
  gap: 8px;
}

.filter-conditions {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-row {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.filter-footer {
  margin-top: 12px;
}

.max-hint {
  font-size: 12px;
  color: #8c8c8c;
}
</style>
