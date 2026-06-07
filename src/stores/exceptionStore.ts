import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { ExceptionRecord, ExceptionStatus, ExceptionSeverity, ExceptionType } from '@/types'
import { mockService } from '@/services/mockService'

export const useExceptionStore = defineStore('exception', () => {
  const exceptions = ref<ExceptionRecord[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedIds = ref<string[]>([])
  const currentExceptionId = ref<string | null>(null)

  const openExceptions = computed(() => exceptions.value.filter(e => e.status === 'open'))
  const inProgressExceptions = computed(() => exceptions.value.filter(e => e.status === 'in_progress'))
  const pendingEvidenceExceptions = computed(() => exceptions.value.filter(e => e.status === 'pending_evidence'))
  const resolvedExceptions = computed(() => exceptions.value.filter(e => e.status === 'resolved'))

  const currentException = computed(() =>
    currentExceptionId.value ? exceptions.value.find(e => e.id === currentExceptionId.value) : null
  )

  const exceptionsByStatus = computed(() => {
    const map: Record<ExceptionStatus, ExceptionRecord[]> = {
      open: [],
      in_progress: [],
      resolved: [],
      closed: [],
      pending_evidence: []
    }
    exceptions.value.forEach(exc => {
      map[exc.status].push(exc)
    })
    return map
  })

  const exceptionsBySeverity = computed(() => {
    const map: Record<ExceptionSeverity, ExceptionRecord[]> = {
      critical: [],
      high: [],
      medium: [],
      low: [],
      info: []
    }
    exceptions.value.forEach(exc => {
      map[exc.severity].push(exc)
    })
    return map
  })

  const exceptionsByType = computed(() => {
    const map: Record<ExceptionType, ExceptionRecord[]> = {
      unused: [],
      burst: [],
      misconfig: [],
      quota_exceeded: [],
      auth_failure: []
    }
    exceptions.value.forEach(exc => {
      map[exc.type].push(exc)
    })
    return map
  })

  const selectedExceptions = computed(() =>
    exceptions.value.filter(e => selectedIds.value.includes(e.id))
  )

  async function fetchExceptions(filters?: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.getExceptions(filters)
      exceptions.value = result
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  async function createException(data: Omit<ExceptionRecord, 'id' | 'createdAt' | 'updatedAt'>) {
    loading.value = true
    error.value = null
    try {
      const newExc = await mockService.createException(data)
      exceptions.value.push(newExc)
      return newExc
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function updateException(id: string, data: Partial<ExceptionRecord>) {
    loading.value = true
    error.value = null
    try {
      const updated = await mockService.updateException(id, data)
      const index = exceptions.value.findIndex(e => e.id === id)
      if (index !== -1) {
        exceptions.value[index] = updated
      }
      return updated
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function resolveException(id: string, resolution: string) {
    loading.value = true
    error.value = null
    try {
      const resolved = await mockService.resolveException(id, resolution)
      const index = exceptions.value.findIndex(e => e.id === id)
      if (index !== -1) {
        exceptions.value[index] = resolved
      }
      return resolved
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function closeException(id: string) {
    loading.value = true
    error.value = null
    try {
      const closed = await mockService.closeException(id)
      const index = exceptions.value.findIndex(e => e.id === id)
      if (index !== -1) {
        exceptions.value[index] = closed
      }
      return closed
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function batchUpdateStatus(ids: string[], status: ExceptionStatus) {
    loading.value = true
    error.value = null
    try {
      await mockService.batchUpdateExceptionStatus(ids, status)
      exceptions.value = exceptions.value.map(e =>
        ids.includes(e.id) ? { ...e, status, updatedAt: new Date().toISOString() } : e
      )
      selectedIds.value = []
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  function selectException(id: string) {
    currentExceptionId.value = id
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
    selectedIds.value = exceptions.value.map(e => e.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function getExceptionById(id: string) {
    return exceptions.value.find(e => e.id === id)
  }

  function getExceptionsByAppId(appId: string) {
    return exceptions.value.filter(e => e.sandboxAppId === appId)
  }

  return {
    exceptions,
    loading,
    error,
    selectedIds,
    currentExceptionId,
    openExceptions,
    inProgressExceptions,
    pendingEvidenceExceptions,
    resolvedExceptions,
    currentException,
    exceptionsByStatus,
    exceptionsBySeverity,
    exceptionsByType,
    selectedExceptions,
    fetchExceptions,
    createException,
    updateException,
    resolveException,
    closeException,
    batchUpdateStatus,
    selectException,
    toggleSelection,
    selectAll,
    clearSelection,
    getExceptionById,
    getExceptionsByAppId
  }
})
