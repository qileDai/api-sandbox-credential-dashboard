import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { SandboxApp, SandboxAppStatus } from '@/types'
import { mockService } from '@/services/mockService'

export const useSandboxAppStore = defineStore('sandboxApp', () => {
  const apps = ref<SandboxApp[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedIds = ref<string[]>([])
  const currentAppId = ref<string | null>(null)

  const activeApps = computed(() => apps.value.filter(a => a.status === 'active'))
  const suspendedApps = computed(() => apps.value.filter(a => a.status === 'suspended'))
  const archivedApps = computed(() => apps.value.filter(a => a.status === 'archived'))

  const currentApp = computed(() =>
    currentAppId.value ? apps.value.find(a => a.id === currentAppId.value) : null
  )

  const appsByStatus = computed(() => {
    const map: Record<SandboxAppStatus, SandboxApp[]> = {
      active: [],
      inactive: [],
      suspended: [],
      archived: []
    }
    apps.value.forEach(app => {
      map[app.status].push(app)
    })
    return map
  })

  const selectedApps = computed(() =>
    apps.value.filter(a => selectedIds.value.includes(a.id))
  )

  async function fetchApps(filters?: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.getSandboxApps(filters)
      apps.value = result
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  async function createApp(data: Omit<SandboxApp, 'id' | 'createdAt' | 'updatedAt'>) {
    loading.value = true
    error.value = null
    try {
      const newApp = await mockService.createSandboxApp(data)
      apps.value.push(newApp)
      return newApp
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function updateApp(id: string, data: Partial<SandboxApp>) {
    loading.value = true
    error.value = null
    try {
      const updated = await mockService.updateSandboxApp(id, data)
      const index = apps.value.findIndex(a => a.id === id)
      if (index !== -1) {
        apps.value[index] = updated
      }
      return updated
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function deleteApp(id: string) {
    loading.value = true
    error.value = null
    try {
      await mockService.deleteSandboxApp(id)
      apps.value = apps.value.filter(a => a.id !== id)
      selectedIds.value = selectedIds.value.filter(sid => sid !== id)
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function batchUpdateStatus(ids: string[], status: SandboxAppStatus) {
    loading.value = true
    error.value = null
    try {
      await mockService.batchUpdateSandboxAppStatus(ids, status)
      apps.value = apps.value.map(a =>
        ids.includes(a.id) ? { ...a, status, updatedAt: new Date().toISOString() } : a
      )
      selectedIds.value = []
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  function selectApp(id: string) {
    currentAppId.value = id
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
    selectedIds.value = apps.value.map(a => a.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function getAppById(id: string) {
    return apps.value.find(a => a.id === id)
  }

  return {
    apps,
    loading,
    error,
    selectedIds,
    currentAppId,
    activeApps,
    suspendedApps,
    archivedApps,
    currentApp,
    appsByStatus,
    selectedApps,
    fetchApps,
    createApp,
    updateApp,
    deleteApp,
    batchUpdateStatus,
    selectApp,
    toggleSelection,
    selectAll,
    clearSelection,
    getAppById
  }
})
