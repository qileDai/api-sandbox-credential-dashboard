import { describe, it, expect } from 'vitest'
import {
  calculatePriorityScore,
  validateEvidenceCompleteness,
  determineRiskGroup,
  validateStateTransition,
  calculateCredentialHealth,
  validateImportData,
  mergeRiskGroups
} from '@/utils/calculations'

describe('calculatePriorityScore', () => {
  it('should calculate priority score with default config', () => {
    const result = calculatePriorityScore({
      usageRate: 80,
      renewalApprovalRate: 90,
      abnormalCallCount: 2,
      severityScore: 30,
      historicalFrequency: 5,
      processingDeadlineHours: 48,
      evidenceCompleteness: 100
    })

    expect(result.priorityScore).toBeGreaterThan(0)
    expect(result.priorityScore).toBeLessThanOrEqual(100)
    expect(result.breakdown).toHaveLength(7)
    expect(result.recommendation).toBeDefined()
  })

  it('should return recommend approve for high scores', () => {
    const result = calculatePriorityScore({
      usageRate: 100,
      renewalApprovalRate: 100,
      abnormalCallCount: 0,
      severityScore: 0,
      historicalFrequency: 10,
      processingDeadlineHours: 72,
      evidenceCompleteness: 100
    })

    expect(result.recommendation).toBe('approve')
  })

  it('should return recommend reject for low scores', () => {
    const result = calculatePriorityScore({
      usageRate: 0,
      renewalApprovalRate: 0,
      abnormalCallCount: 20,
      severityScore: 100,
      historicalFrequency: 0,
      processingDeadlineHours: 0,
      evidenceCompleteness: 0
    })

    expect(result.recommendation).toBe('reject')
  })

  it('should include breakdown explanation', () => {
    const result = calculatePriorityScore({
      usageRate: 50,
      renewalApprovalRate: 50,
      abnormalCallCount: 5,
      severityScore: 50,
      historicalFrequency: 5,
      processingDeadlineHours: 36,
      evidenceCompleteness: 50
    })

    result.breakdown.forEach(item => {
      expect(item.explanation).toBeDefined()
      expect(item.factor).toBeDefined()
      expect(item.weight).toBeGreaterThan(0)
    })
  })
})

describe('validateEvidenceCompleteness', () => {
  it('should return complete when all evidence exists', () => {
    const result = validateEvidenceCompleteness('app-001', 'cred-001', 'sample-001')

    expect(result.complete).toBe(true)
    expect(result.missing).toHaveLength(0)
  })

  it('should return missing fields when evidence is incomplete', () => {
    const result = validateEvidenceCompleteness(null, 'cred-001', 'sample-001')

    expect(result.complete).toBe(false)
    expect(result.missing).toContain('沙箱应用')
  })

  it('should return all missing when no evidence provided', () => {
    const result = validateEvidenceCompleteness(null, null, null)

    expect(result.complete).toBe(false)
    expect(result.missing).toHaveLength(3)
  })
})

describe('determineRiskGroup', () => {
  it('should return critical priority for high abnormal count', () => {
    const result = determineRiskGroup('app-001', 15)

    expect(result.isRiskGroup).toBe(true)
    expect(result.priority).toBe('critical')
  })

  it('should return elevated priority for moderate abnormal count', () => {
    const result = determineRiskGroup('app-001', 6)

    expect(result.isRiskGroup).toBe(true)
    expect(result.priority).toBe('elevated')
  })

  it('should return normal priority for low abnormal count', () => {
    const result = determineRiskGroup('app-001', 2)

    expect(result.isRiskGroup).toBe(false)
    expect(result.priority).toBe('normal')
  })
})

describe('validateStateTransition', () => {
  const allowedTransitions = {
    pending: ['approved', 'rejected'],
    approved: ['suspended', 'revoked'],
    rejected: ['pending'],
    suspended: ['active', 'revoked']
  }

  it('should allow valid transition', () => {
    const result = validateStateTransition('pending', 'approved', allowedTransitions)

    expect(result.valid).toBe(true)
  })

  it('should reject invalid transition', () => {
    const result = validateStateTransition('pending', 'suspended', allowedTransitions)

    expect(result.valid).toBe(false)
    expect(result.message).toBeDefined()
  })
})

describe('calculateCredentialHealth', () => {
  it('should return healthy for active credential', () => {
    const result = calculateCredentialHealth({
      daysSinceLastUsed: 5,
      currentUsageRate: 80,
      renewalStatus: 'active',
      exceptionCount: 0,
      avgLatency: 100
    })

    expect(result.healthLevel).toBe('healthy')
    expect(result.healthScore).toBeGreaterThanOrEqual(70)
  })

  it('should return critical for long unused credential', () => {
    const result = calculateCredentialHealth({
      daysSinceLastUsed: 90,
      currentUsageRate: 5,
      renewalStatus: 'rejected',
      exceptionCount: 10,
      avgLatency: 2000
    })

    expect(result.healthLevel).toBe('critical')
    expect(result.issues.length).toBeGreaterThan(0)
  })

  it('should include specific issues', () => {
    const result = calculateCredentialHealth({
      daysSinceLastUsed: 60,
      currentUsageRate: 5,
      renewalStatus: 'active',
      exceptionCount: 0,
      avgLatency: 100
    })

    expect(result.issues.some(i => i.includes('长期未使用'))).toBe(true)
  })
})

describe('validateImportData', () => {
  const rules = {
    requiredFields: ['name', 'type'],
    fieldTypes: {
      name: 'string' as const,
      type: 'enum' as const,
      count: 'number' as const
    },
    enumValues: {
      type: ['api_key', 'oauth2', 'jwt']
    }
  }

  it('should validate correct data', () => {
    const result = validateImportData({
      name: 'Test Credential',
      type: 'api_key',
      count: 100
    }, rules)

    expect(result.valid).toBe(true)
    expect(result.errors).toHaveLength(0)
  })

  it('should reject missing required fields', () => {
    const result = validateImportData({
      type: 'api_key'
    }, rules)

    expect(result.valid).toBe(false)
    expect(result.errors.some(e => e.field === 'name')).toBe(true)
  })

  it('should reject invalid enum value', () => {
    const result = validateImportData({
      name: 'Test',
      type: 'invalid_type'
    }, rules)

    expect(result.valid).toBe(false)
    expect(result.errors.some(e => e.field === 'type')).toBe(true)
  })

  it('should reject invalid number', () => {
    const result = validateImportData({
      name: 'Test',
      type: 'api_key',
      count: 'not_a_number'
    }, rules)

    expect(result.valid).toBe(false)
  })
})

describe('mergeRiskGroups', () => {
  const now = new Date()
  const recentTime = new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString()
  const oldTime = new Date(now.getTime() - 48 * 60 * 60 * 1000).toISOString()

  it('should merge exceptions within time window', () => {
    const exceptions = [
      { sandboxAppId: 'app-001', type: 'burst', severity: 'high', timestamp: recentTime },
      { sandboxAppId: 'app-001', type: 'quota', severity: 'medium', timestamp: recentTime }
    ]

    const result = mergeRiskGroups(exceptions, 24)

    expect(result).toHaveLength(1)
    expect(result[0].sandboxAppId).toBe('app-001')
    expect(result[0].count).toBe(2)
  })

  it('should not merge exceptions outside time window', () => {
    const exceptions = [
      { sandboxAppId: 'app-001', type: 'burst', severity: 'high', timestamp: oldTime },
      { sandboxAppId: 'app-001', type: 'quota', severity: 'medium', timestamp: oldTime }
    ]

    const result = mergeRiskGroups(exceptions, 24)

    expect(result).toHaveLength(0)
  })

  it('should not merge single exceptions', () => {
    const exceptions = [
      { sandboxAppId: 'app-001', type: 'burst', severity: 'high', timestamp: recentTime }
    ]

    const result = mergeRiskGroups(exceptions, 24)

    expect(result).toHaveLength(0)
  })

  it('should calculate max severity correctly', () => {
    const exceptions = [
      { sandboxAppId: 'app-001', type: 'burst', severity: 'low', timestamp: recentTime },
      { sandboxAppId: 'app-001', type: 'quota', severity: 'critical', timestamp: recentTime },
      { sandboxAppId: 'app-001', type: 'error', severity: 'medium', timestamp: recentTime }
    ]

    const result = mergeRiskGroups(exceptions, 24)

    expect(result[0].maxSeverity).toBe('critical')
  })
})