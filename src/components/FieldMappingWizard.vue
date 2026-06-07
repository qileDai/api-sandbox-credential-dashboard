<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { NSteps, NStep, NButton, NInput, NSelect, NAlert } from 'naive-ui'
import type { FieldMapping } from '@/types/ui'

interface Props {
  sourceFields: Array<{ key: string; label: string; type: string }>
  targetFields: Array<{ key: string; label: string; type: string; required: boolean }>
  modelValue: FieldMapping[]
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [mappings: FieldMapping[]]
  'confirm': [mappings: FieldMapping[]]
  'cancel': []
}>()

const currentStep = ref(1)
const mappings = ref<FieldMapping[]>(
  props.modelValue.length > 0 ? [...props.modelValue] : []
)

const unMappedTargets = computed(() => {
  const mappedKeys = new Set(mappings.value.map(m => m.targetField))
  return props.targetFields.filter(f => !mappedKeys.has(f.key))
})

const unMappedSources = computed(() => {
  const mappedSources = new Set(mappings.value.map(m => m.sourceField))
  return props.sourceFields.filter(f => !mappedSources.has(f.key))
})

const transformOptions = [
  { label: '无', value: 'none' },
  { label: '转为小写', value: 'lowercase' },
  { label: '转为大写', value: 'uppercase' },
  { label: '去空格', value: 'trim' },
  { label: '日期格式', value: 'date_format' },
  { label: '数字格式化', value: 'number_format' }
]

const stepTitles = ['选择源字段', '映射目标字段', '配置转换规则', '确认映射']

watch(mappings, (newMappings) => {
  emit('update:modelValue', newMappings)
}, { deep: true })

function addMapping() {
  if (unMappedTargets.value.length > 0 && unMappedSources.value.length > 0) {
    const target = unMappedTargets.value[0]
    const source = unMappedSources.value[0]
    mappings.value.push({
      sourceField: source.key,
      targetField: target.key,
      required: target.required,
      transform: 'none'
    })
  }
}

function removeMapping(index: number) {
  mappings.value.splice(index, 1)
}

function autoMap() {
  const newMappings: FieldMapping[] = []
  props.sourceFields.forEach(source => {
    const target = props.targetFields.find(t =>
      t.key.toLowerCase() === source.key.toLowerCase() ||
      t.label.includes(source.label) ||
      source.label.includes(t.label)
    )
    if (target) {
      newMappings.push({
        sourceField: source.key,
        targetField: target.key,
        required: target.required,
        transform: 'none'
      })
    }
  })
  mappings.value = newMappings
}

function nextStep() {
  if (currentStep.value < 4) {
    currentStep.value++
  }
}

function prevStep() {
  if (currentStep.value > 1) {
    currentStep.value--
  }
}

function handleConfirm() {
  emit('confirm', mappings.value)
}

const mappingSummary = computed(() => {
  const total = props.targetFields.length
  const mapped = mappings.value.length
  const required = props.targetFields.filter(f => f.required).length
  const mappedRequired = mappings.value.filter(m =>
    props.targetFields.find(t => t.key === m.targetField)?.required
  ).length
  return { total, mapped, required, mappedRequired }
})
</script>

<template>
  <div class="field-mapping-wizard">
    <NSteps :current="currentStep" class="wizard-steps">
      <NStep v-for="(title, index) in stepTitles" :key="index" :title="title" />
    </NSteps>

    <div class="wizard-content">
      <div v-if="currentStep === 1" class="step-content">
        <NAlert type="info" title="选择源字段" style="margin-bottom: 16px">
          从左侧列表选择要映射的源字段，拖拽或点击添加映射关系
        </NAlert>

        <div class="field-selection">
          <div class="field-panel">
            <h4>源字段 ({{ sourceFields.length }})</h4>
            <div class="field-list">
              <div
                v-for="field in sourceFields"
                :key="field.key"
                class="field-item"
                :class="{ mapped: mappings.some(m => m.sourceField === field.key) }"
              >
                <span class="field-label">{{ field.label }}</span>
                <span class="field-key">{{ field.key }}</span>
              </div>
            </div>
          </div>

          <div class="field-panel">
            <h4>目标字段 ({{ targetFields.length }})</h4>
            <div class="field-list">
              <div
                v-for="field in targetFields"
                :key="field.key"
                class="field-item"
                :class="{
                  mapped: mappings.some(m => m.targetField === field.key),
                  required: field.required
                }"
              >
                <span class="field-label">{{ field.label }}</span>
                <span v-if="field.required" class="required-badge">必填</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div v-else-if="currentStep === 2" class="step-content">
        <div class="mapping-header">
          <span>已创建 {{ mappings.length }} 个映射</span>
          <div class="mapping-actions">
            <NButton size="small" @click="autoMap">自动映射</NButton>
            <NButton size="small" type="primary" @click="addMapping" :disabled="unMappedTargets.length === 0">
              添加映射
            </NButton>
          </div>
        </div>

        <div class="mapping-list">
          <div v-if="mappings.length === 0" class="empty-mapping">
            <span>暂无映射关系，请点击"添加映射"创建</span>
          </div>

          <div
            v-for="(mapping, index) in mappings"
            :key="index"
            class="mapping-row"
          >
            <NSelect
              v-model="mapping.sourceField"
              :options="sourceFields.map(f => ({ label: f.label, value: f.key }))"
              placeholder="选择源字段"
              size="small"
              style="width: 180px"
            />
            <span class="arrow">→</span>
            <NSelect
              v-model="mapping.targetField"
              :options="targetFields.map(f => ({ label: f.label, value: f.key }))"
              placeholder="选择目标字段"
              size="small"
              style="width: 180px"
            />
            <NButton text type="error" size="small" @click="removeMapping(index)">
              删除
            </NButton>
          </div>
        </div>
      </div>

      <div v-else-if="currentStep === 3" class="step-content">
        <NAlert type="info" title="转换规则配置" style="margin-bottom: 16px">
          为每个字段配置数据转换规则，可选配置
        </NAlert>

        <div class="transform-list">
          <div
            v-for="(mapping, index) in mappings"
            :key="index"
            class="transform-row"
          >
            <span class="transform-field">{{ mapping.sourceField }} → {{ mapping.targetField }}</span>
            <NSelect
              v-model="mapping.transform"
              :options="transformOptions"
              placeholder="选择转换规则"
              size="small"
              style="width: 180px"
            />
            <NInput
              v-if="mapping.transform !== 'none'"
              v-model="mapping.defaultValue"
              placeholder="默认值"
              size="small"
              style="width: 120px"
            />
          </div>
        </div>
      </div>

      <div v-else-if="currentStep === 4" class="step-content">
        <NAlert type="success" title="映射确认" style="margin-bottom: 16px">
          确认以下映射关系后，点击确认完成字段映射
        </NAlert>

        <div class="summary-card">
          <div class="summary-row">
            <span>总目标字段:</span>
            <strong>{{ mappingSummary.total }}</strong>
          </div>
          <div class="summary-row">
            <span>已映射:</span>
            <strong>{{ mappingSummary.mapped }}</strong>
          </div>
          <div class="summary-row">
            <span>必填字段:</span>
            <strong>{{ mappingSummary.required }}</strong>
          </div>
          <div class="summary-row">
            <span>已映射必填:</span>
            <strong :class="{ 'text-error': mappingSummary.mappedRequired < mappingSummary.required }">
              {{ mappingSummary.mappedRequired }}
            </strong>
          </div>
        </div>

        <div class="mapping-preview">
          <h4>映射预览</h4>
          <table class="preview-table">
            <thead>
              <tr>
                <th>源字段</th>
                <th>目标字段</th>
                <th>转换规则</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(m, i) in mappings" :key="i">
                <td>{{ m.sourceField }}</td>
                <td>{{ m.targetField }}</td>
                <td>{{ m.transform || '无' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>

    <div class="wizard-footer">
      <NButton v-if="currentStep > 1" @click="prevStep">上一步</NButton>
      <NButton v-if="currentStep < 4" type="primary" @click="nextStep">下一步</NButton>
      <NButton v-if="currentStep === 4" type="primary" @click="handleConfirm">
        确认映射 ({{ mappings.length }})
      </NButton>
      <NButton @click="emit('cancel')">取消</NButton>
    </div>
  </div>
</template>

<style scoped>
.field-mapping-wizard {
  background: white;
  border-radius: 8px;
  padding: 24px;
}

.wizard-steps {
  margin-bottom: 32px;
}

.wizard-content {
  min-height: 300px;
}

.step-content {
  padding: 16px 0;
}

.field-selection {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
}

.field-panel h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
}

.field-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 300px;
  overflow-y: auto;
}

.field-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  background: #fafafa;
  border-radius: 6px;
  border: 1px solid #f0f0f0;
  cursor: pointer;
  transition: all 0.15s;
}

.field-item:hover {
  border-color: #1890ff;
  background: #e6f7ff;
}

.field-item.mapped {
  opacity: 0.5;
  background: #f5f5f5;
}

.field-item.required {
  border-left: 3px solid #1890ff;
}

.field-label {
  font-size: 13px;
  font-weight: 500;
}

.field-key {
  font-size: 11px;
  color: #8c8c8c;
}

.required-badge {
  font-size: 10px;
  padding: 2px 6px;
  background: #1890ff;
  color: white;
  border-radius: 3px;
}

.mapping-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.mapping-actions {
  display: flex;
  gap: 8px;
}

.mapping-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mapping-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.arrow {
  color: #8c8c8c;
  font-size: 18px;
}

.empty-mapping {
  text-align: center;
  padding: 48px;
  color: #8c8c8c;
}

.transform-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.transform-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.transform-field {
  width: 200px;
  font-size: 13px;
}

.summary-card {
  background: #fafafa;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 24px;
}

.summary-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.summary-row:last-child {
  border-bottom: none;
}

.text-error {
  color: #ff4d4f;
}

.mapping-preview h4 {
  margin: 0 0 12px 0;
  font-size: 14px;
  font-weight: 600;
}

.preview-table {
  width: 100%;
  border-collapse: collapse;
}

.preview-table th,
.preview-table td {
  padding: 10px 12px;
  text-align: left;
  border-bottom: 1px solid #f0f0f0;
}

.preview-table th {
  font-weight: 600;
  font-size: 13px;
  background: #fafafa;
}

.wizard-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}
</style>
