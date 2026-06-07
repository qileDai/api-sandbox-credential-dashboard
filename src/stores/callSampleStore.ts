import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { CallSample } from '@/types'
import { mockService } from '@/services/mockService'

export const useCallSampleStore = defineStore('callSample', () => {
  const callSamples = ref<CallSample[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)
  const selectedIds = ref<string[]>([])

  const effectiveSamples = computed(() =>
    callSamples.value.filter(s => !s.effectiveTo || new Date(s.effectiveTo) > new Date())
  )

  const expiredSamples = computed(() =>
    callSamples.value.filter(s => s.effectiveTo && new Date(s.effectiveTo) <= new Date())
  )

  const samplesByCategory = computed(() => {
    const map: Record<string, CallSample[]> = {}
    callSamples.value.forEach(sample => {
      if (!map[sample.category]) {
        map[sample.category] = []
      }
      map[sample.category].push(sample)
    })
    return map
  })

  const selectedSamples = computed(() =>
    callSamples.value.filter(s => selectedIds.value.includes(s.id))
  )

  async function fetchCallSamples(filters?: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.getCallSamples(filters)
      callSamples.value = result
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  async function createCallSample(data: Omit<CallSample, 'id' | 'createdAt' | 'updatedAt'>) {
    loading.value = true
    error.value = null
    try {
      const newSample = await mockService.createCallSample(data)
      callSamples.value.push(newSample)
      return newSample
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function updateCallSample(id: string, data: Partial<CallSample>) {
    loading.value = true
    error.value = null
    try {
      const updated = await mockService.updateCallSample(id, data)
      const index = callSamples.value.findIndex(s => s.id === id)
      if (index !== -1) {
        callSamples.value[index] = updated
      }
      return updated
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  async function deleteCallSample(id: string) {
    loading.value = true
    error.value = null
    try {
      await mockService.deleteCallSample(id)
      callSamples.value = callSamples.value.filter(s => s.id !== id)
      selectedIds.value = selectedIds.value.filter(sid => sid !== id)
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
    selectedIds.value = callSamples.value.map(s => s.id)
  }

  function clearSelection() {
    selectedIds.value = []
  }

  function getCallSampleById(id: string) {
    return callSamples.value.find(s => s.id === id)
  }

  return {
    callSamples,
    loading,
    error,
    selectedIds,
    effectiveSamples,
    expiredSamples,
    samplesByCategory,
    selectedSamples,
    fetchCallSamples,
    createCallSample,
    updateCallSample,
    deleteCallSample,
    toggleSelection,
    selectAll,
    clearSelection,
    getCallSampleById
  }
})
