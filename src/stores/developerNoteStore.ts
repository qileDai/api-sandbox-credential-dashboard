import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { DeveloperNote, AuditAction } from '@/types'
import { mockService } from '@/services/mockService'

export const useDeveloperNoteStore = defineStore('developerNote', () => {
  const notes = ref<DeveloperNote[]>([])
  const loading = ref(false)
  const error = ref<string | null>(null)

  const recentNotes = computed(() =>
    [...notes.value].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()).slice(0, 50)
  )

  const notesByAction = computed(() => {
    const map: Record<AuditAction, DeveloperNote[]> = {
      create: [],
      update: [],
      delete: [],
      approve: [],
      reject: [],
      suspend: [],
      restore: [],
      export: [],
      import: []
    }
    notes.value.forEach(note => {
      map[note.action].push(note)
    })
    return map
  })

  const notesByEntity = computed(() => {
    const byApp = new Map<string, DeveloperNote[]>()
    const byCredential = new Map<string, DeveloperNote[]>()
    notes.value.forEach(note => {
      if (note.sandboxAppId) {
        const existing = byApp.get(note.sandboxAppId) || []
        existing.push(note)
        byApp.set(note.sandboxAppId, existing)
      }
      if (note.credentialId) {
        const existing = byCredential.get(note.credentialId) || []
        existing.push(note)
        byCredential.set(note.credentialId, existing)
      }
    })
    return { byApp, byCredential }
  })

  async function fetchNotes(filters?: Record<string, unknown>) {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.getDeveloperNotes(filters)
      notes.value = result
    } catch (e) {
      error.value = (e as Error).message
    } finally {
      loading.value = false
    }
  }

  async function createNote(data: Omit<DeveloperNote, 'id' | 'createdAt'>) {
    loading.value = true
    error.value = null
    try {
      const newNote = await mockService.createDeveloperNote(data)
      notes.value.unshift(newNote)
      return newNote
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  function getNotesByAppId(appId: string) {
    return notes.value.filter(n => n.sandboxAppId === appId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }

  function getNotesByCredentialId(credentialId: string) {
    return notes.value.filter(n => n.credentialId === credentialId)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }

  function getNotesByOperator(operator: string) {
    return notes.value.filter(n => n.operator === operator)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
  }

  async function exportNotes(ids: string[]) {
    loading.value = true
    error.value = null
    try {
      const result = await mockService.exportNotes(ids)
      return result
    } catch (e) {
      error.value = (e as Error).message
      throw e
    } finally {
      loading.value = false
    }
  }

  return {
    notes,
    loading,
    error,
    recentNotes,
    notesByAction,
    notesByEntity,
    fetchNotes,
    createNote,
    getNotesByAppId,
    getNotesByCredentialId,
    getNotesByOperator,
    exportNotes
  }
})
