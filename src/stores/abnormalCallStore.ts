import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { AbnormalCall, ExceptionStatus } from '@/types'
import { mockService } from '@/services/mockService'

export const useAbnormalCallStore = defineStore('abnormalCall', () => {
  const abnormalCalls = ref<AbnormalCall[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedIds = ref<string[]>([])
  const currentCallId = ref<string | null>(null)

  const openCalls = computed(() => abnormalCalls.value.filter(c => c.status === 'open' || c.status === 'in_progress'))
  const resolvedCalls = computed(() => abnormalCalls.value.filter(c => c.status === 'resolved' || c.status === 'closed'))

  const callsByStatus = computed(() => {
    const map: Record<ExceptionStatus, AbnormalCall[]> = {
      open: [],
      in_progress: [],
      resolved: [],
      closed: [],
      pending_evidence: []
    }
    abnormalCalls.value.forEach(call => {
      map[call.status].push(call)
    })
    return map
  })

  const callsByRiskGroup = computed(() => {
    const map: Record<string, AbnormalCall[]> = {}
    abnormalCalls.value.forEach(call => {
      if (call.riskGroupId) {
        if (!map[call.riskGroupId]) {
          map[call.riskGroupId] = []
        }
        map[call.riskGroupId].push(call)
      }
    })
    return map
  })

  const currentCall = computed(() =>
    currentCallId.value ? abnormalCalls.value.find(c => c.id === currentCallId.value) : null
  )

  const selectedCalls = computed(() =>
    abnormalCalls.value.filter(c => selectedIds.value.includes(c.id))
  )

  async function fetchAbnormalCalls(filters?: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.getAbnormalCalls(filters)
      abnormalCalls.value = result
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  async function createAbnormalCall(data: Omit<AbnormalCall, 'id' | 'createdAt' | 'updatedAt'>) {
    loading.value = true
    error.value = null
    try {
      const newCall = await mockService.createAbnormalCall(data)
      abnormalCalls.value.push(newCall)
      return newCall
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function updateAbnormalCall(id: string, data: Partial<AbnormalCall>) {
    loading.value = true
    error.value = null
    try {
      const updated = await mockService.updateAbnormalCall(id, data)
      const index = abnormalCalls.value.findIndex(c => c.id === id)
      if (index !== -1) {
        abnormalCalls.value[index] = updated
      }
      return updated
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function resolveCall(id: string) {
    loading.value = true
    error.value = null
    try {
      const resolved = await mockService.resolveAbnormalCall(id)
      const index = abnormalCalls.value.findIndex(c => c.id === id)
      if (index !== -1) {
        abnormalCalls.value[index] = resolved
      }
      return resolved
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function restrictCall(id: string) {
    loading.value = true
    error.value = null
    try {
      const restricted = await mockService.restrictAbnormalCall(id)
      const index = abnormalCalls.value.findIndex(c => c.id === id)
      if (index !== -1) {
        abnormalCalls.value[index] = restricted
      }
      return restricted
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function mergeToRiskGroup(ids: string[], reason: string) {
    loading.value = true
    error.value = null
    try {
      await mockService.mergeAbnormalCallsToRiskGroup(ids, reason)
      const groupId = `RG-${Date.now()}`
      abnormalCalls.value = abnormalCalls.value.map(c =>
        ids.includes(c.id) ? { ...c, riskGroupId: groupId, updatedAt: new Date().toISOString() } : c
      )
      selectedIds.value = []
      return groupId
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  function selectCall(id: string) {
    currentCallId.value = id
  }

  function toggleSelection(id: string) {
    const index = selectedIds.value.indexOf(id)
    if (index === -1) {
      selectedIds.value.push(id)
    } else {
      selectedIds.value.splice(index, 1)
    }
  }

  function selectAll() {
    selectedIds.value = abnormalCalls.value.map(c => c.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function getAbnormalCallById(id: string) {
    return abnormalCalls.value.find(c => c.id === id)
  }

  function getCallsByAppId(appId: string) {
    return abnormalCalls.value.filter(c => c.sandboxAppId === appId)
  }

  return {
    abnormalCalls,
    loading,
    error,
    selectedIds,
    currentCallId,
    openCalls,
    resolvedCalls,
    callsByStatus,
    callsByRiskGroup,
    currentCall,
    selectedCalls,
    fetchAbnormalCalls,
    createAbnormalCall,
    updateAbnormalCall,
    resolveCall,
    restrictCall,
    mergeToRiskGroup,
    selectCall,
    toggleSelection,
    selectAll,
    clearSelection,
    getAbnormalCallById,
    getCallsByAppId
  }
})
