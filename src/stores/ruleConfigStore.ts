import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RuleConfig, RuleConfigStatus, ImportPreview } from '@/types'
import { mockService } from '@/services/mockService'

export const useRuleConfigStore = defineStore('ruleConfig', () => {
  const ruleConfigs = ref<RuleConfig[]>([])
  const importPreviews = ref<ImportPreview[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const draftConfig = ref<Record<string, unknown> | null>(null)

  const activeConfigs = computed(() => ruleConfigs.value.filter(c => c.status === 'active'))
  const draftConfigs = computed(() => ruleConfigs.value.filter(c => c.status === 'draft'))

  const configsByStatus = computed(() => {
    const map: Record<RuleConfigStatus, RuleConfig[]> = {
      draft: [],
      active: [],
      archived: [],
      superseded: []
    }
    ruleConfigs.value.forEach(config => {
      map[config.status].push(config)
    })
    return map
  })

  const latestConfig = computed(() =>
    [...ruleConfigs.value].sort((a, b) =>
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    )[0]
  )

  async function fetchRuleConfigs(filters?: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.getRuleConfigs(filters)
      ruleConfigs.value = result
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  async function createRuleConfig(data: Omit<RuleConfig, 'id' | 'createdAt' | 'updatedAt'>) {
    loading.value = true
    error.value = null
    try {
      const newConfig = await mockService.createRuleConfig(data)
      ruleConfigs.value.push(newConfig)
      return newConfig
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function updateRuleConfig(id: string, data: Partial<RuleConfig>) {
    loading.value = true
    error.value = null
    try {
      const updated = await mockService.updateRuleConfig(id, data)
      const index = ruleConfigs.value.findIndex(c => c.id === id)
      if (index !== -1) {
        ruleConfigs.value[index] = updated
      }
      return updated
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function activateConfig(id: string) {
    loading.value = true
    error.value = null
    try {
      const activated = await mockService.activateRuleConfig(id)
      const index = ruleConfigs.value.findIndex(c => c.id === id)
      if (index !== -1) {
        ruleConfigs.value[index] = activated
      }
      return activated
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function archiveConfig(id: string) {
    loading.value = true
    error.value = null
    try {
      const archived = await mockService.archiveRuleConfig(id)
      const index = ruleConfigs.value.findIndex(c => c.id === id)
      if (index !== -1) {
        ruleConfigs.value[index] = archived
      }
      return archived
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function importRules(data: unknown[], batchNumber: string, source: string) {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.importRules(data, batchNumber, source)
      importPreviews.value = result.previews
      return result
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function commitImport() {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.commitRuleImport()
      return result
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  function saveDraft(config: Record<string, unknown>) {
    draftConfig.value = config
  }

  function clearDraft() {
    draftConfig.value = null
  }

  function clearImportPreviews() {
    importPreviews.value = []
  }

  function getRuleConfigById(id: string) {
    return ruleConfigs.value.find(c => c.id === id)
  }

  return {
    ruleConfigs,
    importPreviews,
    loading,
    error,
    draftConfig,
    activeConfigs,
    draftConfigs,
    configsByStatus,
    latestConfig,
    fetchRuleConfigs,
    createRuleConfig,
    updateRuleConfig,
    activateConfig,
    archiveConfig,
    importRules,
    commitImport,
    saveDraft,
    clearDraft,
    clearImportPreviews,
    getRuleConfigById
  }
})
