import type { CalculationConfig } from '@/types'

export interface CalculationResult {
  priorityScore: number
  riskScore: number
  recommendation: 'approve' | 'reject' | 'review' | 'suspend'
  breakdown: Array<{
    factor: string
    value: number
    weight: number
    contribution: number
    explanation: string
  }>
  timestamp: string
}

export interface PriorityWeights {
  usageRate: number
  renewalApprovalRate: number
  abnormalCallCount: number
  severityScore: number
  historicalFrequency: number
  processingDeadlineHours: number
  evidenceCompleteness: number
}

const DEFAULT_CONFIG: CalculationConfig = {
  weights: {
    usageRate: 0.2,
    renewalApprovalRate: 0.15,
    abnormalCallCount: 0.2,
    severityScore: 0.15,
    historicalFrequency: 0.1,
    processingDeadlineHours: 0.1,
    evidenceCompleteness: 0.1
  },
  thresholds: {
    critical: 80,
    high: 60,
    medium: 40,
    low: 20
  },
  version: '1.0.0'
}

export function calculatePriorityScore(
  metrics: {
    usageRate: number
    renewalApprovalRate: number
    abnormalCallCount: number
    severityScore: number
    historicalFrequency: number
    processingDeadlineHours: number
    evidenceCompleteness: number
  },
  config: CalculationConfig = DEFAULT_CONFIG
): CalculationResult {
  const { weights, thresholds } = config

  const breakdown = [
    {
      factor: '凭证使用率',
      value: metrics.usageRate,
      weight: weights.usageRate,
      contribution: metrics.usageRate * weights.usageRate,
      explanation: `使用率 ${metrics.usageRate}% × 权重 ${weights.usageRate}`
    },
    {
      factor: '续期通过率',
      value: metrics.renewalApprovalRate,
      weight: weights.renewalApprovalRate,
      contribution: metrics.renewalApprovalRate * weights.renewalApprovalRate,
      explanation: `通过率 ${metrics.renewalApprovalRate}% × 权重 ${weights.renewalApprovalRate}`
    },
    {
      factor: '异常调用次数',
      value: metrics.abnormalCallCount,
      weight: weights.abnormalCallCount,
      contribution: Math.max(0, (100 - metrics.abnormalCallCount * 5)) * weights.abnormalCallCount,
      explanation: `异常次数 ${metrics.abnormalCallCount} 次，扣分后 × 权重 ${weights.abnormalCallCount}`
    },
    {
      factor: '异常严重度',
      value: metrics.severityScore,
      weight: weights.severityScore,
      contribution: Math.max(0, (100 - metrics.severityScore)) * weights.severityScore,
      explanation: `严重度评分 ${metrics.severityScore}，扣分后 × 权重 ${weights.severityScore}`
    },
    {
      factor: '历史频次',
      value: metrics.historicalFrequency,
      weight: weights.historicalFrequency,
      contribution: Math.min(metrics.historicalFrequency * 10, 100) * weights.historicalFrequency,
      explanation: `频次 ${metrics.historicalFrequency} 次/月，标准化后 × 权重 ${weights.historicalFrequency}`
    },
    {
      factor: '处理时限',
      value: metrics.processingDeadlineHours,
      weight: weights.processingDeadlineHours,
      contribution: Math.max(0, (72 - metrics.processingDeadlineHours) / 72 * 100) * weights.processingDeadlineHours,
      explanation: `剩余 ${metrics.processingDeadlineHours} 小时，扣分后 × 权重 ${weights.processingDeadlineHours}`
    },
    {
      factor: '证据完整度',
      value: metrics.evidenceCompleteness,
      weight: weights.evidenceCompleteness,
      contribution: metrics.evidenceCompleteness * weights.evidenceCompleteness,
      explanation: `完整度 ${metrics.evidenceCompleteness}% × 权重 ${weights.evidenceCompleteness}`
    }
  ]

  const priorityScore = Math.min(100, Math.max(0, breakdown.reduce((sum, b) => sum + b.contribution, 0)))
  const riskScore = Math.max(0, 100 - priorityScore)

  let recommendation: CalculationResult['recommendation']
  if (priorityScore >= thresholds.critical) {
    recommendation = 'approve'
  } else if (priorityScore >= thresholds.high) {
    recommendation = 'review'
  } else if (priorityScore >= thresholds.medium) {
    recommendation = 'suspend'
  } else {
    recommendation = 'reject'
  }

  return {
    priorityScore: Math.round(priorityScore * 100) / 100,
    riskScore: Math.round(riskScore * 100) / 100,
    recommendation,
    breakdown,
    timestamp: new Date().toISOString()
  }
}

export function validateEvidenceCompleteness(
  sandboxAppId: string | null,
  credentialId: string | null,
  callSampleId: string | null
): { complete: boolean; missing: string[] } {
  const missing: string[] = []

  if (!sandboxAppId) {
    missing.push('沙箱应用')
  }
  if (!credentialId) {
    missing.push('测试凭证')
  }
  if (!callSampleId) {
    missing.push('调用样例')
  }

  return {
    complete: missing.length === 0,
    missing
  }
}

export function determineRiskGroup(
  _sandboxAppId: string,
  abnormalCallCount: number,
  timeWindowHours: number = 24
): { isRiskGroup: boolean; priority: 'normal' | 'elevated' | 'critical' } {
  if (abnormalCallCount >= 10) {
    return { isRiskGroup: true, priority: 'critical' }
  } else if (abnormalCallCount >= 5) {
    return { isRiskGroup: true, priority: 'elevated' }
  } else if (abnormalCallCount >= 3 && timeWindowHours <= 24) {
    return { isRiskGroup: true, priority: 'elevated' }
  }
  return { isRiskGroup: false, priority: 'normal' }
}

export function validateStateTransition(
  currentStatus: string,
  targetStatus: string,
  allowedTransitions: Record<string, string[]>
): { valid: boolean; message?: string } {
  const allowed = allowedTransitions[currentStatus] || []

  if (allowed.includes(targetStatus)) {
    return { valid: true }
  }

  return {
    valid: false,
    message: `不允许从 ${currentStatus} 直接跳转到 ${targetStatus}，允许的目标状态: ${allowed.join(', ') || '无'}`
  }
}

export function calculateCredentialHealth(
  metrics: {
    daysSinceLastUsed: number
    currentUsageRate: number
    renewalStatus: string
    exceptionCount: number
    avgLatency: number
  }
): {
  healthScore: number
  healthLevel: 'healthy' | 'warning' | 'critical'
  issues: string[]
} {
  let score = 100
  const issues: string[] = []

  if (metrics.daysSinceLastUsed > 60) {
    score -= 40
    issues.push(`长期未使用: ${metrics.daysSinceLastUsed}天`)
  } else if (metrics.daysSinceLastUsed > 30) {
    score -= 20
    issues.push(`使用间隔过长: ${metrics.daysSinceLastUsed}天`)
  }

  if (metrics.currentUsageRate < 10) {
    score -= 20
    issues.push('使用率过低')
  }

  if (metrics.renewalStatus === 'rejected') {
    score -= 30
    issues.push('续期被拒绝')
  } else if (metrics.renewalStatus === 'pending') {
    score -= 10
    issues.push('续期待处理')
  }

  if (metrics.exceptionCount > 5) {
    score -= 25
    issues.push(`异常次数过多: ${metrics.exceptionCount}次`)
  } else if (metrics.exceptionCount > 2) {
    score -= 10
    issues.push(`存在异常: ${metrics.exceptionCount}次`)
  }

  if (metrics.avgLatency > 1000) {
    score -= 15
    issues.push(`延迟过高: ${metrics.avgLatency}ms`)
  }

  score = Math.max(0, Math.min(100, score))

  let healthLevel: 'healthy' | 'warning' | 'critical'
  if (score >= 70) {
    healthLevel = 'healthy'
  } else if (score >= 40) {
    healthLevel = 'warning'
  } else {
    healthLevel = 'critical'
  }

  return {
    healthScore: score,
    healthLevel,
    issues
  }
}

export function validateImportData(
  row: Record<string, unknown>,
  rules: {
    requiredFields: string[]
    fieldTypes: Record<string, 'string' | 'number' | 'date' | 'enum'>
    enumValues?: Record<string, string[]>
  }
): { valid: boolean; errors: Array<{ field: string; message: string }> } {
  const errors: Array<{ field: string; message: string }> = []

  for (const field of rules.requiredFields) {
    if (row[field] === undefined || row[field] === null || row[field] === '') {
      errors.push({ field, message: `字段 ${field} 为必填项` })
    }
  }

  for (const [field, type] of Object.entries(rules.fieldTypes)) {
    const value = row[field]
    if (value === undefined || value === null || value === '') continue

    switch (type) {
      case 'number':
        if (typeof value !== 'number' && isNaN(Number(value))) {
          errors.push({ field, message: `字段 ${field} 必须为数字` })
        }
        break

      case 'date':
        const date = new Date(value as string)
        if (isNaN(date.getTime())) {
          errors.push({ field, message: `字段 ${field} 日期格式无效` })
        }
        break

      case 'enum':
        const allowedValues = rules.enumValues?.[field]
        if (allowedValues && !allowedValues.includes(value as string)) {
          errors.push({ field, message: `字段 ${field} 值不在允许范围内: ${allowedValues.join(', ')}` })
        }
        break
    }
  }

  return {
    valid: errors.length === 0,
    errors
  }
}

export function generateExportData(
  data: Record<string, unknown>[],
  fields: string[],
  format: 'csv' | 'json' = 'csv'
): string {
  if (format === 'json') {
    return JSON.stringify(data.map(row => {
      const filtered: Record<string, unknown> = {}
      fields.forEach(f => {
        if (row[f] !== undefined) {
          filtered[f] = row[f]
        }
      })
      return filtered
    }), null, 2)
  }

  const header = fields.join(',')
  const rows = data.map(row => {
    return fields.map(field => {
      const value = row[field]
      if (value === null || value === undefined) return ''
      const str = String(value)
      return str.includes(',') || str.includes('"') || str.includes('\n')
        ? `"${str.replace(/"/g, '""')}"`
        : str
    }).join(',')
  })

  return [header, ...rows].join('\n')
}

export function mergeRiskGroups(
  exceptions: Array<{
    sandboxAppId: string
    type: string
    severity: string
    timestamp: string
  }>,
  timeWindowHours: number = 24
): Array<{
  sandboxAppId: string
  exceptionIds: string[]
  maxSeverity: string
  count: number
  timeWindowStart: string
}> {
  const now = new Date()
  const windowMs = timeWindowHours * 60 * 60 * 1000

  const grouped = new Map<string, typeof exceptions>()

  for (const exc of exceptions) {
    const excTime = new Date(exc.timestamp).getTime()
    if (now.getTime() - excTime > windowMs) continue

    const existing = grouped.get(exc.sandboxAppId) || []
    existing.push(exc)
    grouped.set(exc.sandboxAppId, existing)
  }

  return Array.from(grouped.entries())
    .filter(([, excs]) => excs.length > 1)
    .map(([sandboxAppId, excs]) => {
      const severityOrder = ['critical', 'high', 'medium', 'low', 'info']
      const maxSeverity = excs.reduce((max, e) => {
        return severityOrder.indexOf(e.severity) < severityOrder.indexOf(max) ? e.severity : max
      }, 'info')

      return {
        sandboxAppId,
        exceptionIds: excs.map((_, i) => `exc-${i}`),
        maxSeverity,
        count: excs.length,
        timeWindowStart: excs[0].timestamp
      }
    })
}

export { DEFAULT_CONFIG }
