import { describe, it, expect } from 'vitest'
import { seedData } from '@/services/mockService'

describe('Seed Data Validation', () => {
  it('should have at least 35 seed data items', () => {
    const totalItems =
      seedData.sandboxApps.length +
      seedData.credentials.length +
      seedData.callSamples.length +
      seedData.exceptions.length +
      seedData.renewals.length +
      seedData.abnormalCalls.length +
      seedData.developerNotes.length +
      seedData.ruleConfigs.length

    expect(totalItems).toBeGreaterThanOrEqual(35)
  })

  it('should have valid sandbox apps', () => {
    seedData.sandboxApps.forEach(app => {
      expect(app.id).toBeDefined()
      expect(app.code).toBeDefined()
      expect(app.name).toBeDefined()
      expect(app.owner).toBeDefined()
      expect(app.status).toBeDefined()
      expect(['active', 'suspended', 'inactive', 'archived', 'pending_review']).toContain(app.status)
    })
  })

  it('should have valid credentials', () => {
    seedData.credentials.forEach(cred => {
      expect(cred.id).toBeDefined()
      expect(cred.credentialId).toBeDefined()
      expect(cred.type).toBeDefined()
      expect(['api_key', 'oauth2', 'jwt', 'custom']).toContain(cred.type)
    })
  })

  it('should have valid call samples', () => {
    seedData.callSamples.forEach(sample => {
      expect(sample.id).toBeDefined()
      expect(sample.ruleCode).toBeDefined()
      expect(sample.threshold).toBeGreaterThan(0)
      expect(sample.weight).toBeGreaterThan(0)
    })
  })

  it('should cover various exception statuses', () => {
    const statuses = new Set(seedData.exceptions.map(e => e.status))
    expect(statuses.has('pending_evidence')).toBe(true)
    expect(statuses.has('open')).toBe(true)
    expect(statuses.has('resolved')).toBe(true)
  })

  it('should have business-relevant names (no placeholders)', () => {
    const placeholderPatterns = ['item', 'test', 'demo', 'foo', 'bar', 'temp']

    ;[...seedData.sandboxApps, ...seedData.credentials].forEach(item => {
      const name = 'name' in item ? item.name : ''
      const code = 'code' in item ? item.code : ''

      placeholderPatterns.forEach(pattern => {
        expect(name.toLowerCase()).not.toContain(pattern)
        expect(code.toLowerCase()).not.toContain(pattern)
      })
    })
  })

  it('should have realistic credential usage data', () => {
    seedData.credentials.forEach(cred => {
      expect(cred.usageCount).toBeGreaterThanOrEqual(0)
      if (cred.status === 'active' && cred.lastUsedAt) {
        expect(new Date(cred.lastUsedAt).getTime()).toBeLessThanOrEqual(Date.now())
      }
    })
  })
})

describe('Domain Rules', () => {
  it('should have evidence requirements for pending_evidence status', () => {
    const pendingEvidenceExceptions = seedData.exceptions.filter(
      e => e.status === 'pending_evidence'
    )

    pendingEvidenceExceptions.forEach(exc => {
      expect(exc.sandboxAppId).toBeDefined()
      expect(exc.credentialId).toBeDefined()
    })
  })

  it('should have proper severity levels for exceptions', () => {
    const validSeverities = ['critical', 'high', 'medium', 'low', 'info']

    seedData.exceptions.forEach(exc => {
      expect(validSeverities).toContain(exc.severity)
    })
  })

  it('should have renewal applications with proper status', () => {
    const validStatuses = ['pending', 'approved', 'rejected']

    seedData.renewals.forEach(renewal => {
      expect(validStatuses).toContain(renewal.status)
    })
  })
})