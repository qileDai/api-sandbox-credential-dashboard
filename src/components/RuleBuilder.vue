<script setup lang="ts">
import { ref, computed } from 'vue'
import { NInput, NSelect, NButton, NTag, NCollapse, NCollapseItem, NPopconfirm } from 'naive-ui'

interface RuleCondition {
  id: string
  field: string
  operator: string
  value: unknown
  logical?: 'AND' | 'OR'
}

interface RuleAction {
  id: string
  type: string
  params: Record<string, unknown>
}

interface Rule {
  id: string
  name: string
  description?: string
  conditions: RuleCondition[]
  actions: RuleAction[]
  enabled: boolean
  priority: number
}

interface Props {
  modelValue: Rule[]
  fields: Array<{ key: string; label: string; type: string }>
}

const props = defineProps<Props>()

const emit = defineEmits<{
  'update:modelValue': [rules: Rule[]]
  'save': [rules: Rule[]]
}>()

const rules = ref<Rule[]>([...props.modelValue])
const editingRuleId = ref<string | null>(null)

const operatorOptions = [
  { label: '等于', value: 'eq' },
  { label: '不等于', value: 'ne' },
  { label: '大于', value: 'gt' },
  { label: '小于', value: 'lt' },
  { label: '包含', value: 'contains' },
  { label: '在...中', value: 'in' }
]

const actionTypes = [
  { label: '发送通知', value: 'notify' },
  { label: '更新状态', value: 'update_status' },
  { label: '记录日志', value: 'log' },
  { label: '触发webhook', value: 'webhook' },
  { label: '自动关闭', value: 'auto_close' }
]

const currentRule = computed(() => {
  return rules.value.find(r => r.id === editingRuleId.value)
})

function createRule(): Rule {
  return {
    id: `rule-${Date.now()}`,
    name: '新建规则',
    description: '',
    conditions: [],
    actions: [],
    enabled: true,
    priority: rules.value.length + 1
  }
}

function addRule() {
  const newRule = createRule()
  rules.value.push(newRule)
  editingRuleId.value = newRule.id
  emit('update:modelValue', rules.value)
}

function editRule(id: string) {
  editingRuleId.value = id
}

function deleteRule(id: string) {
  const index = rules.value.findIndex(r => r.id === id)
  if (index > -1) {
    rules.value.splice(index, 1)
    if (editingRuleId.value === id) {
      editingRuleId.value = null
    }
    emit('update:modelValue', rules.value)
  }
}

function addCondition() {
  if (!currentRule.value) return
  currentRule.value.conditions.push({
    id: `cond-${Date.now()}`,
    field: props.fields[0]?.key || '',
    operator: 'eq',
    value: '',
    logical: 'AND'
  })
}

function removeCondition(index: number) {
  if (!currentRule.value) return
  currentRule.value.conditions.splice(index, 1)
}

function addAction() {
  if (!currentRule.value) return
  currentRule.value.actions.push({
    id: `action-${Date.now()}`,
    type: 'notify',
    params: {}
  })
}

function removeAction(index: number) {
  if (!currentRule.value) return
  currentRule.value.actions.splice(index, 1)
}

function saveRule() {
  emit('save', rules.value)
  editingRuleId.value = null
}

function cancelEdit() {
  editingRuleId.value = null
}

function updateRuleName(id: string, name: string) {
  const rule = rules.value.find(r => r.id === id)
  if (rule) {
    rule.name = name
    emit('update:modelValue', rules.value)
  }
}
</script>

<template>
  <div class="rule-builder">
    <div class="builder-header">
      <h4 class="builder-title">规则配置</h4>
      <NButton type="primary" size="small" @click="addRule">+ 新建规则</NButton>
    </div>

    <div v-if="rules.length === 0" class="empty-rules">
      <span>暂无规则配置，点击"新建规则"创建</span>
    </div>

    <NCollapse v-else class="rules-collapse">
      <NCollapseItem
        v-for="rule in rules"
        :key="rule.id"
        :title="rule.name"
        :name="rule.id"
      >
        <template #header-extra>
          <div class="rule-header-extra" @click.stop>
            <NTag :type="rule.enabled ? 'success' : 'default'" size="small">
              {{ rule.enabled ? '已启用' : '已禁用' }}
            </NTag>
            <NButton
              v-if="editingRuleId !== rule.id"
              text
              type="primary"
              size="small"
              @click="editRule(rule.id)"
            >
              编辑
            </NButton>
            <NPopconfirm @positive-click="deleteRule(rule.id)">
              <template #trigger>
                <NButton text type="error" size="small">删除</NButton>
              </template>
              确定删除此规则?
            </NPopconfirm>
          </div>
        </template>

        <div v-if="editingRuleId === rule.id" class="rule-editor">
          <div class="editor-section">
            <label class="section-label">规则名称</label>
            <NInput
              :value="rule.name"
              placeholder="输入规则名称"
              @update:value="(val) => updateRuleName(rule.id, val)"
            />
          </div>

          <div class="editor-section">
            <label class="section-label">规则描述</label>
            <NInput
              :value="rule.description"
              placeholder="输入规则描述"
              type="textarea"
              :rows="2"
            />
          </div>

          <div class="editor-section">
            <div class="section-header">
              <label class="section-label">条件</label>
              <NButton size="small" @click="addCondition">+ 添加条件</NButton>
            </div>
            <div class="conditions-list">
              <div
                v-for="(cond, index) in rule.conditions"
                :key="cond.id"
                class="condition-row"
              >
                <NTag v-if="index > 0" size="small">{{ cond.logical }}</NTag>
                <NSelect
                  v-model="cond.field"
                  :options="fields.map(f => ({ label: f.label, value: f.key }))"
                  placeholder="字段"
                  size="small"
                  style="width: 140px"
                />
                <NSelect
                  v-model="cond.operator"
                  :options="operatorOptions"
                  placeholder="运算符"
                  size="small"
                  style="width: 100px"
                />
                <NInput
                  v-model="cond.value as string"
                  placeholder="值"
                  size="small"
                  style="width: 160px"
                />
                <NButton text type="error" size="small" @click="removeCondition(index)">
                  删除
                </NButton>
              </div>
              <div v-if="rule.conditions.length === 0" class="empty-conditions">
                暂无条件，点击添加
              </div>
            </div>
          </div>

          <div class="editor-section">
            <div class="section-header">
              <label class="section-label">动作</label>
              <NButton size="small" @click="addAction">+ 添加动作</NButton>
            </div>
            <div class="actions-list">
              <div
                v-for="(action, index) in rule.actions"
                :key="action.id"
                class="action-row"
              >
                <NSelect
                  v-model="action.type"
                  :options="actionTypes"
                  placeholder="动作类型"
                  size="small"
                  style="width: 140px"
                />
                <NInput
                  v-model="action.params['value'] as string"
                  placeholder="参数"
                  size="small"
                  style="width: 200px"
                />
                <NButton text type="error" size="small" @click="removeAction(index)">
                  删除
                </NButton>
              </div>
              <div v-if="rule.actions.length === 0" class="empty-actions">
                暂无动作，点击添加
              </div>
            </div>
          </div>

          <div class="editor-actions">
            <NButton @click="cancelEdit">取消</NButton>
            <NButton type="primary" @click="saveRule">保存规则</NButton>
          </div>
        </div>

        <div v-else class="rule-preview">
          <div class="preview-section">
            <span class="preview-label">描述:</span>
            <span>{{ rule.description || '无' }}</span>
          </div>
          <div class="preview-section">
            <span class="preview-label">条件:</span>
            <span>{{ rule.conditions.length }} 个</span>
          </div>
          <div class="preview-section">
            <span class="preview-label">动作:</span>
            <span>{{ rule.actions.length }} 个</span>
          </div>
        </div>
      </NCollapseItem>
    </NCollapse>
  </div>
</template>

<style scoped>
.rule-builder {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.builder-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.builder-title {
  margin: 0;
  font-size: 16px;
  font-weight: 600;
}

.empty-rules {
  text-align: center;
  padding: 48px;
  color: #8c8c8c;
}

.rules-collapse {
  margin-top: 8px;
}

.rule-header-extra {
  display: flex;
  align-items: center;
  gap: 12px;
}

.rule-editor {
  padding: 16px 0;
}

.editor-section {
  margin-bottom: 20px;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.section-label {
  display: block;
  font-size: 13px;
  font-weight: 600;
  color: #262626;
  margin-bottom: 8px;
}

.section-header .section-label {
  margin-bottom: 0;
}

.conditions-list,
.actions-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  background: #fafafa;
  border-radius: 6px;
}

.condition-row,
.action-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.empty-conditions,
.empty-actions {
  text-align: center;
  padding: 16px;
  color: #8c8c8c;
  font-size: 13px;
}

.editor-actions {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid #f0f0f0;
}

.rule-preview {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.preview-section {
  display: flex;
  gap: 8px;
  font-size: 13px;
}

.preview-label {
  color: #8c8c8c;
  font-weight: 500;
}
</style>
