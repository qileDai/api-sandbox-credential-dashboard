import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { FilterCondition, SortCondition, UIBatchOperation, RuleConfigDraft, DetailDrawerState } from '@/types/ui'

export const useUiStore = defineStore('ui', () => {
  const filterConditions = ref<FilterCondition[]>([])
  const sortCondition = ref<SortCondition | null>(null)
  const selectedIds = ref<Set<string>>(new Set())
  const batchOperationQueue = ref<UIBatchOperation[]>([])
  const ruleConfigDraft = ref<RuleConfigDraft | null>(null)
  const detailDrawer = ref<DetailDrawerState>({
    visible: false,
    type: null,
    id: null,
    mode: 'view'
  })
  const commandPaletteVisible = ref(false)
  const shortcutHelpVisible = ref(false)
  const activeView = ref('dashboard')
  const sidebarCollapsed = ref(false)
  const notifications = ref<Array<{
    id: string
    type: 'success' | 'warning' | 'error' | 'info'
    message: string
    timestamp: number
    read: boolean
  }>>([])

  const hasActiveFilters = computed(() => filterConditions.value.length > 0)
  const selectedCount = computed(() => selectedIds.value.size)
  const hasBatchOperations = computed(() => batchOperationQueue.value.length > 0)

  function setFilterConditions(conditions: FilterCondition[]) {
    filterConditions.value = conditions
  }

  function addFilterCondition(condition: FilterCondition) {
    filterConditions.value.push(condition)
  }

  function removeFilterCondition(index: number) {
    filterConditions.value.splice(index, 1)
  }

  function clearFilters() {
    filterConditions.value = []
  }

  function setSortCondition(condition: SortCondition | null) {
    sortCondition.value = condition
  }

  function toggleSelection(id: string) {
    if (selectedIds.value.has(id)) {
      selectedIds.value.delete(id)
    } else {
      selectedIds.value.add(id)
    }
    selectedIds.value = new Set(selectedIds.value)
  }

  function selectAll(ids: string[]) {
    selectedIds.value = new Set(ids)
  }

  function clearSelection() {
    selectedIds.value = new Set()
  }

  function addBatchOperation(operation: Omit<UIBatchOperation, 'status'>) {
    batchOperationQueue.value.push({
      ...operation,
      status: 'pending'
    })
  }

  function updateBatchOperation(index: number, updates: Partial<UIBatchOperation>) {
    batchOperationQueue.value[index] = {
      ...batchOperationQueue.value[index],
      ...updates
    }
  }

  function removeBatchOperation(index: number) {
    batchOperationQueue.value.splice(index, 1)
  }

  function clearBatchOperations() {
    batchOperationQueue.value = []
  }

  function setRuleConfigDraft(draft: RuleConfigDraft | null) {
    ruleConfigDraft.value = draft
  }

  function updateRuleConfigDraft(updates: Partial<RuleConfigDraft>) {
    if (ruleConfigDraft.value) {
      ruleConfigDraft.value = { ...ruleConfigDraft.value, ...updates }
    }
  }

  function openDetailDrawer(type: DetailDrawerState['type'], id: string | null, mode: DetailDrawerState['mode'] = 'view') {
    detailDrawer.value = { visible: true, type, id, mode }
  }

  function closeDetailDrawer() {
    detailDrawer.value = { visible: false, type: null, id: null, mode: 'view' }
  }

  function toggleCommandPalette() {
    commandPaletteVisible.value = !commandPaletteVisible.value
  }

  function toggleShortcutHelp() {
    shortcutHelpVisible.value = !shortcutHelpVisible.value
  }

  function setActiveView(view: string) {
    activeView.value = view
  }

  function toggleSidebar() {
    sidebarCollapsed.value = !sidebarCollapsed.value
  }

  function addNotification(notification: Omit<typeof notifications.value[0], 'id' | 'timestamp' | 'read'>) {
    notifications.value.push({
      ...notification,
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      timestamp: Date.now(),
      read: false
    })
  }

  function markNotificationRead(id: string) {
    const notification = notifications.value.find(n => n.id === id)
    if (notification) {
      notification.read = true
    }
  }

  function clearNotifications() {
    notifications.value = []
  }

  return {
    filterConditions,
    sortCondition,
    selectedIds,
    batchOperationQueue,
    ruleConfigDraft,
    detailDrawer,
    commandPaletteVisible,
    shortcutHelpVisible,
    activeView,
    sidebarCollapsed,
    notifications,
    hasActiveFilters,
    selectedCount,
    hasBatchOperations,
    setFilterConditions,
    addFilterCondition,
    removeFilterCondition,
    clearFilters,
    setSortCondition,
    toggleSelection,
    selectAll,
    clearSelection,
    addBatchOperation,
    updateBatchOperation,
    removeBatchOperation,
    clearBatchOperations,
    setRuleConfigDraft,
    updateRuleConfigDraft,
    openDetailDrawer,
    closeDetailDrawer,
    toggleCommandPalette,
    toggleShortcutHelp,
    setActiveView,
    toggleSidebar,
    addNotification,
    markNotificationRead,
    clearNotifications
  }
})