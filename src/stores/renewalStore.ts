import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { RenewalApplication, RenewalStatus } from '@/types'
import { mockService } from '@/services/mockService'

export const useRenewalStore = defineStore('renewal', () => {
  const renewals = ref<RenewalApplication[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedIds = ref<string[]>([])

  const pendingRenewals = computed(() => renewals.value.filter(r => r.status === 'pending'))
  const approvedRenewals = computed(() => renewals.value.filter(r => r.status === 'approved'))
  const rejectedRenewals = computed(() => renewals.value.filter(r => r.status === 'rejected'))

  const renewalsByStatus = computed(() => {
    const map: Record<RenewalStatus, RenewalApplication[]> = {
      pending: [],
      approved: [],
      rejected: [],
      expired: []
    }
    renewals.value.forEach(r => {
      map[r.status].push(r)
    })
    return map
  })

  const selectedRenewals = computed(() =>
    renewals.value.filter(r => selectedIds.value.includes(r.id))
  )

  async function fetchRenewals(filters?: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.getRenewals(filters)
      renewals.value = result
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  async function createRenewal(data: Omit<RenewalApplication, 'id' | 'createdAt' | 'updatedAt'>) {
    loading.value = true
    error.value = null
    try {
      const newRenewal = await mockService.createRenewal(data)
      renewals.value.push(newRenewal)
      return newRenewal
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function approveRenewal(id: string, comment?: string) {
    loading.value = true
    error.value = null
    try {
      const approved = await mockService.approveRenewal(id, comment)
      const index = renewals.value.findIndex(r => r.id === id)
      if (index !== -1) {
        renewals.value[index] = approved
      }
      return approved
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function rejectRenewal(id: string, reason: string) {
    loading.value = true
    error.value = null
    try {
      const rejected = await mockService.rejectRenewal(id, reason)
      const index = renewals.value.findIndex(r => r.id === id)
      if (index !== -1) {
        renewals.value[index] = rejected
      }
      return rejected
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function batchApprove(ids: string[]) {
    loading.value = true
    error.value = null
    try {
      await mockService.batchApproveRenewals(ids)
      renewals.value = renewals.value.map(r =>
        ids.includes(r.id) ? { ...r, status: 'approved' as RenewalStatus, updatedAt: new Date().toISOString() } : r
      )
      selectedIds.value = []
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function batchReject(ids: string[], reason: string) {
    loading.value = true
    error.value = null
    try {
      await mockService.batchRejectRenewals(ids, reason)
      renewals.value = renewals.value.map(r =>
        ids.includes(r.id) ? { ...r, status: 'rejected' as RenewalStatus, updatedAt: new Date().toISOString() } : r
      )
      selectedIds.value = []
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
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
    selectedIds.value = renewals.value.map(r => r.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function getRenewalById(id: string) {
    return renewals.value.find(r => r.id === id)
  }

  async function updateRenewal(id: string, updates: Partial<RenewalApplication>) {
    loading.value = true
    error.value = null
    try {
      const updated = await mockService.updateRenewal(id, updates)
      const index = renewals.value.findIndex(r => r.id === id)
      if (index !== -1) {
        renewals.value[index] = { ...renewals.value[index], ...updated }
      }
      return updated
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  return {
    renewals,
    loading,
    error,
    selectedIds,
    pendingRenewals,
    approvedRenewals,
    rejectedRenewals,
    renewalsByStatus,
    selectedRenewals,
    fetchRenewals,
    createRenewal,
    approveRenewal,
    rejectRenewal,
    updateRenewal,
    batchApprove,
    batchReject,
    toggleSelection,
    selectAll,
    clearSelection,
    getRenewalById
  }
})
