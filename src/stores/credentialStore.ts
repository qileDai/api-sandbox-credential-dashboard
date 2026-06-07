import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { TestCredential, CredentialStatus, CredentialPriority } from '@/types'
import { mockService } from '@/services/mockService'

export const useCredentialStore = defineStore('credential', () => {
  const credentials = ref<TestCredential[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedIds = ref<string[]>([])
  const currentCredentialId = ref<string | null>(null)

  const activeCredentials = computed(() => credentials.value.filter(c => c.status === 'active'))
  const expiredCredentials = computed(() => credentials.value.filter(c => c.status === 'expired'))
  const suspendedCredentials = computed(() => credentials.value.filter(c => c.status === 'suspended'))
  const pendingReviewCredentials = computed(() => credentials.value.filter(c => c.status === 'pending_review'))

  const currentCredential = computed(() =>
    currentCredentialId.value ? credentials.value.find(c => c.id === currentCredentialId.value) : null
  )

  const credentialsByStatus = computed(() => {
    const map: Record<CredentialStatus, TestCredential[]> = {
      active: [],
      expired: [],
      revoked: [],
      pending_review: [],
      suspended: []
    }
    credentials.value.forEach(cred => {
      map[cred.status].push(cred)
    })
    return map
  })

  const credentialsByPriority = computed(() => {
    const map: Record<CredentialPriority, TestCredential[]> = {
      critical: [],
      high: [],
      medium: [],
      low: []
    }
    credentials.value.forEach(cred => {
      map[cred.priority].push(cred)
    })
    return map
  })

  const selectedCredentials = computed(() =>
    credentials.value.filter(c => selectedIds.value.includes(c.id))
  )

  async function fetchCredentials(filters?: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.getCredentials(filters)
      credentials.value = result
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  async function createCredential(data: Omit<TestCredential, 'id' | 'createdAt' | 'updatedAt'>) {
    loading.value = true
    error.value = null
    try {
      const newCred = await mockService.createCredential(data)
      credentials.value.push(newCred)
      return newCred
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function updateCredential(id: string, data: Partial<TestCredential>) {
    loading.value = true
    error.value = null
    try {
      const updated = await mockService.updateCredential(id, data)
      const index = credentials.value.findIndex(c => c.id === id)
      if (index !== -1) {
        credentials.value[index] = updated
      }
      return updated
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function deleteCredential(id: string) {
    loading.value = true
    error.value = null
    try {
      await mockService.deleteCredential(id)
      credentials.value = credentials.value.filter(c => c.id !== id)
      selectedIds.value = selectedIds.value.filter(sid => sid !== id)
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function batchUpdateStatus(ids: string[], status: CredentialStatus) {
    loading.value = true
    error.value = null
    try {
      await mockService.batchUpdateCredentialStatus(ids, status)
      credentials.value = credentials.value.map(c =>
        ids.includes(c.id) ? { ...c, status, updatedAt: new Date().toISOString() } : c
      )
      selectedIds.value = []
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function renewCredential(id: string, reason: string) {
    loading.value = true
    error.value = null
    try {
      const renewed = await mockService.renewCredential(id, reason)
      const index = credentials.value.findIndex(c => c.id === id)
      if (index !== -1) {
        credentials.value[index] = renewed
      }
      return renewed
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  function selectCredential(id: string) {
    currentCredentialId.value = id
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
    selectedIds.value = credentials.value.map(c => c.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function getCredentialById(id: string) {
    return credentials.value.find(c => c.id === id)
  }

  function getCredentialsByAppId(appId: string) {
    return credentials.value.filter(c => c.sandboxAppId === appId)
  }

  return {
    credentials,
    loading,
    error,
    selectedIds,
    currentCredentialId,
    activeCredentials,
    expiredCredentials,
    suspendedCredentials,
    pendingReviewCredentials,
    currentCredential,
    credentialsByStatus,
    credentialsByPriority,
    selectedCredentials,
    fetchCredentials,
    createCredential,
    updateCredential,
    deleteCredential,
    batchUpdateStatus,
    renewCredential,
    selectCredential,
    toggleSelection,
    selectAll,
    clearSelection,
    getCredentialById,
    getCredentialsByAppId
  }
})
