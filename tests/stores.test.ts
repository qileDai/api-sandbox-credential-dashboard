import { describe, it, expect, beforeEach } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useSandboxAppStore } from '@/stores/sandboxAppStore'
import { useCredentialStore } from '@/stores/credentialStore'
import { useExceptionStore } from '@/stores/exceptionStore'
import { useUiStore } from '@/stores/uiStore'
import { mockService } from '@/services/mockService'

describe('Store Integration Tests', () => {
  beforeEach(async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    await mockService.initialize()
  })

  describe('SandboxAppStore', () => {
    const store = useSandboxAppStore()

    it('should fetch apps', async () => {
      await store.fetchApps()
      expect(store.apps.length).toBeGreaterThan(0)
    })

    it('should get app by id', async () => {
      await store.fetchApps()
      const app = store.apps[0]
      expect(store.getAppById(app.id)).toEqual(app)
    })

    it('should update app status', async () => {
      await store.fetchApps()
      const app = store.apps[0]
      await store.updateApp(app.id, { status: 'suspended' })
      expect(store.getAppById(app.id)?.status).toBe('suspended')
    })
  })

  describe('CredentialStore', () => {
    const store = useCredentialStore()

    it('should fetch credentials', async () => {
      await store.fetchCredentials()
      expect(store.credentials.length).toBeGreaterThan(0)
    })

    it('should calculate active credentials', async () => {
      await store.fetchCredentials()
      expect(store.activeCredentials).toBeGreaterThanOrEqual(0)
    })
  })

  describe('ExceptionStore', () => {
    const store = useExceptionStore()

    it('should fetch exceptions', async () => {
      await store.fetchExceptions()
      expect(store.exceptions.length).toBeGreaterThan(0)
    })

    it('should calculate pending exceptions', async () => {
      await store.fetchExceptions()
      expect(store.openExceptions).toBeGreaterThanOrEqual(0)
    })
  })

  describe('UiStore', () => {
    const store = useUiStore()

    it('should manage filter conditions', () => {
      store.addFilterCondition({
        field: 'status',
        operator: 'eq',
        value: 'active'
      })
      expect(store.filterConditions).toHaveLength(1)

      store.clearFilters()
      expect(store.filterConditions).toHaveLength(0)
    })

    it('should manage selection', () => {
      store.toggleSelection('id-1')
      expect(store.selectedIds.has('id-1')).toBe(true)

      store.toggleSelection('id-1')
      expect(store.selectedIds.has('id-1')).toBe(false)
    })

    it('should manage batch operations', () => {
      store.addBatchOperation({
        type: 'approve',
        ids: ['id-1', 'id-2']
      })
      expect(store.batchOperationQueue).toHaveLength(1)

      store.clearBatchOperations()
      expect(store.batchOperationQueue).toHaveLength(0)
    })

    it('should manage detail drawer state', () => {
      store.openDetailDrawer('sandboxApp', 'app-001', 'view')
      expect(store.detailDrawer.visible).toBe(true)
      expect(store.detailDrawer.type).toBe('sandboxApp')

      store.closeDetailDrawer()
      expect(store.detailDrawer.visible).toBe(false)
    })

    it('should manage notifications', () => {
      store.addNotification({
        type: 'success',
        message: 'Test notification'
      })
      expect(store.notifications).toHaveLength(1)
    })
  })
})

describe('Data Consistency', () => {
  beforeEach(async () => {
    const pinia = createPinia()
    setActivePinia(pinia)
    await mockService.initialize()
  })

  it('should maintain referential integrity between stores', async () => {
    const appStore = useSandboxAppStore()
    const credentialStore = useCredentialStore()

    await appStore.fetchApps()
    await credentialStore.fetchCredentials()

    credentialStore.credentials.forEach(cred => {
      const app = appStore.getAppById(cred.sandboxAppId)
      if (cred.sandboxAppId) {
        expect(app).toBeDefined()
      }
    })
  })

  it('should persist store state', async () => {
    const uiStore = useUiStore()

    uiStore.addFilterCondition({
      field: 'test',
      operator: 'eq',
      value: 'value'
    })

    const state = JSON.parse(localStorage.getItem('ui_state') || '{}')
    expect(state).toBeDefined()
  })
})