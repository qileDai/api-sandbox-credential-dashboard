import { z } from 'zod'

export const SandboxAppStatus = z.enum(['active', 'inactive', 'suspended', 'archived'])
export type SandboxAppStatus = z.infer<typeof SandboxAppStatus>

export const CredentialType = z.enum(['api_key', 'oauth2', 'jwt', 'custom'])
export type CredentialType = z.infer<typeof CredentialType>

export const CredentialPriority = z.enum(['critical', 'high', 'medium', 'low'])
export type CredentialPriority = z.infer<typeof CredentialPriority>

export const CredentialStatus = z.enum(['active', 'expired', 'revoked', 'pending_review', 'suspended'])
export type CredentialStatus = z.infer<typeof CredentialStatus>

export const RenewalStatus = z.enum(['pending', 'approved', 'rejected', 'expired'])
export type RenewalStatus = z.infer<typeof RenewalStatus>

export const ExceptionSeverity = z.enum(['critical', 'high', 'medium', 'low', 'info'])
export type ExceptionSeverity = z.infer<typeof ExceptionSeverity>

export const ExceptionType = z.enum(['unused', 'burst', 'misconfig', 'quota_exceeded', 'auth_failure'])
export type ExceptionType = z.infer<typeof ExceptionType>

export const ExceptionStatus = z.enum(['open', 'in_progress', 'resolved', 'closed', 'pending_evidence'])
export type ExceptionStatus = z.infer<typeof ExceptionStatus>

export const ProcessingStatus = z.enum(['pending', 'assigned', 'in_review', 'approved', 'rejected'])
export type ProcessingStatus = z.infer<typeof ProcessingStatus>

export const ImportStatus = z.enum(['success', 'failed', 'partial', 'pending'])
export type ImportStatus = z.infer<typeof ImportStatus>

export const RuleConfigStatus = z.enum(['draft', 'active', 'archived', 'superseded'])
export type RuleConfigStatus = z.infer<typeof RuleConfigStatus>

export const TrendDirection = z.enum(['up', 'down', 'stable'])
export type TrendDirection = z.infer<typeof TrendDirection>

export const BatchOperationType = z.enum(['approve', 'reject', 'suspend', 'archive', 'export', 'delete'])
export type BatchOperationType = z.infer<typeof BatchOperationType>

export const AuditAction = z.enum(['create', 'update', 'delete', 'approve', 'reject', 'suspend', 'restore', 'export', 'import'])
export type AuditAction = z.infer<typeof AuditAction>

export const SandboxAppSchema = z.object({
  id: z.string(),
  code: z.string(),
  name: z.string(),
  owner: z.string(),
  status: SandboxAppStatus,
  createdAt: z.string(),
  updatedAt: z.string(),
  description: z.string().optional(),
  contactEmail: z.string().email().optional(),
  environment: z.enum(['sandbox', 'staging', 'production']),
  tier: z.enum(['free', 'basic', 'premium', 'enterprise'])
})
export type SandboxApp = z.infer<typeof SandboxAppSchema>

export const TestCredentialSchema = z.object({
  id: z.string(),
  credentialId: z.string(),
  type: CredentialType,
  batchId: z.string(),
  priority: CredentialPriority,
  status: CredentialStatus,
  sandboxAppId: z.string(),
  keyHash: z.string(),
  permissions: z.array(z.string()),
  rateLimit: z.number(),
  expiresAt: z.string(),
  lastUsedAt: z.string().optional(),
  usageCount: z.number().default(0),
  remark: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string()
})
export type TestCredential = z.infer<typeof TestCredentialSchema>

export const CallSampleSchema = z.object({
  id: z.string(),
  ruleCode: z.string(),
  threshold: z.number(),
  weight: z.number(),
  effectiveFrom: z.string(),
  effectiveTo: z.string().optional(),
  description: z.string(),
  category: z.string(),
  tags: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string()
})
export type CallSample = z.infer<typeof CallSampleSchema>

export const ExpirationPolicySchema = z.object({
  id: z.string(),
  exceptionType: ExceptionType,
  severity: ExceptionSeverity,
  hitReason: z.string(),
  assignee: z.string(),
  processingDeadline: z.string(),
  closedAt: z.string().optional(),
  status: ExceptionStatus,
  resolution: z.string().optional(),
  evidenceIds: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string()
})
export type ExpirationPolicy = z.infer<typeof ExpirationPolicySchema>

export const RenewalApplicationSchema = z.object({
  id: z.string(),
  evidenceId: z.string(),
  source: z.enum(['auto', 'manual', 'scheduled']),
  summary: z.string(),
  attachmentName: z.string().optional(),
  collectedAt: z.string(),
  confirmedBy: z.string().optional(),
  confirmedAt: z.string().optional(),
  status: RenewalStatus,
  reason: z.string().optional(),
  reviewComment: z.string().optional(),
  reviewedBy: z.string().optional(),
  reviewedAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string()
})
export type RenewalApplication = z.infer<typeof RenewalApplicationSchema>

export const AbnormalCallSchema = z.object({
  id: z.string(),
  metricName: z.string(),
  statisticWindow: z.enum(['hourly', 'daily', 'weekly', 'monthly']),
  currentValue: z.number(),
  targetValue: z.number(),
  threshold: z.number(),
  trend: TrendDirection,
  explanation: z.string().optional(),
  sandboxAppId: z.string(),
  credentialId: z.string().optional(),
  severity: ExceptionSeverity,
  status: ExceptionStatus,
  riskGroupId: z.string().optional(),
  occurredAt: z.string(),
  resolvedAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string()
})
export type AbnormalCall = z.infer<typeof AbnormalCallSchema>

export const DeveloperNoteSchema = z.object({
  id: z.string(),
  operator: z.string(),
  action: AuditAction,
  previousState: z.string().optional(),
  newState: z.string().optional(),
  reason: z.string(),
  timestamp: z.string(),
  sandboxAppId: z.string().optional(),
  credentialId: z.string().optional(),
  metadata: z.record(z.unknown()).optional(),
  createdAt: z.string()
})
export type DeveloperNote = z.infer<typeof DeveloperNoteSchema>

export const RuleConfigSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  status: RuleConfigStatus,
  weights: z.object({
    usageRate: z.number(),
    renewalApprovalRate: z.number(),
    abnormalCallCount: z.number(),
    severityScore: z.number(),
    historicalFrequency: z.number(),
    processingDeadlineHours: z.number(),
    evidenceCompleteness: z.number()
  }),
  batchNumber: z.string().optional(),
  importSource: z.string().optional(),
  importResult: z.object({
    totalRows: z.number(),
    successRows: z.number(),
    failedRows: z.number(),
    errors: z.array(z.string())
  }).optional(),
  validationResult: ImportStatus.optional(),
  errorCount: z.number().optional(),
  successCount: z.number().optional(),
  snapshotVersion: z.string(),
  config: z.record(z.unknown()).optional(),
  createdBy: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string()
})
export type RuleConfig = z.infer<typeof RuleConfigSchema>

export const ExceptionRecordSchema = z.object({
  id: z.string(),
  name: z.string(),
  owner: z.string(),
  status: ExceptionStatus,
  type: ExceptionType,
  severity: ExceptionSeverity,
  sandboxAppId: z.string(),
  credentialId: z.string().optional(),
  description: z.string().optional(),
  assignee: z.string().optional(),
  deadline: z.string().optional(),
  resolution: z.string().optional(),
  resolvedAt: z.string().optional(),
  createdAt: z.string(),
  updatedAt: z.string()
})
export type ExceptionRecord = z.infer<typeof ExceptionRecordSchema>

export const UsageMetricsSchema = z.object({
  credentialId: z.string(),
  usageRate: z.number(),
  renewalApprovalRate: z.number(),
  abnormalCallCount: z.number(),
  severityScore: z.number(),
  historicalFrequency: z.number(),
  processingDeadlineHours: z.number(),
  evidenceCompleteness: z.number(),
  calculatedAt: z.string(),
  breakdown: z.object({
    usageScore: z.number(),
    renewalScore: z.number(),
    abnormalScore: z.number(),
    frequencyScore: z.number(),
    evidenceScore: z.number()
  })
})
export type UsageMetrics = z.infer<typeof UsageMetricsSchema>

export const PriorityScoreSchema = z.object({
  entityId: z.string(),
  entityType: z.enum(['sandbox_app', 'credential', 'exception']),
  priorityScore: z.number(),
  riskLevel: z.enum(['critical', 'high', 'medium', 'low']),
  factors: z.array(z.object({
    factor: z.string(),
    score: z.number(),
    weight: z.number(),
    reason: z.string()
  })),
  calculatedAt: z.string()
})
export type PriorityScore = z.infer<typeof PriorityScoreSchema>

export const ImportPreviewSchema = z.object({
  rowNumber: z.number(),
  data: z.record(z.unknown()),
  status: ImportStatus,
  errors: z.array(z.object({
    field: z.string(),
    message: z.string()
  })),
  warnings: z.array(z.string())
})
export type ImportPreview = z.infer<typeof ImportPreviewSchema>

export const BatchOperationSchema = z.object({
  id: z.string(),
  type: BatchOperationType,
  targetIds: z.array(z.string()),
  targetType: z.enum(['credential', 'sandbox_app', 'exception']),
  status: z.enum(['pending', 'processing', 'completed', 'failed']),
  progress: z.number(),
  result: z.object({
    successCount: z.number(),
    failedCount: z.number(),
    errors: z.array(z.string())
  }).optional(),
  createdBy: z.string(),
  createdAt: z.string(),
  completedAt: z.string().optional()
})
export type BatchOperation = z.infer<typeof BatchOperationSchema>

export const SchemaFilterConditionSchema = z.object({
  field: z.string(),
  operator: z.enum(['eq', 'neq', 'gt', 'gte', 'lt', 'lte', 'contains', 'startsWith', 'endsWith', 'in', 'between']),
  value: z.unknown(),
  logic: z.enum(['and', 'or']).optional()
})
export type SchemaFilterCondition = z.infer<typeof SchemaFilterConditionSchema>

export const FilterPresetSchema = z.object({
  id: z.string(),
  name: z.string(),
  conditions: z.array(SchemaFilterConditionSchema),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional()
})
export type FilterPreset = z.infer<typeof FilterPresetSchema>

export const SchemaDetailDrawerStateSchema = z.object({
  isOpen: z.boolean(),
  type: z.enum(['sandbox_app', 'credential', 'exception', 'renewal', 'abnormal_call', 'rule_config']).nullable(),
  entityId: z.string().nullable(),
  activeTab: z.string().optional(),
  previousRoute: z.string().optional()
})
export type SchemaDetailDrawerState = z.infer<typeof SchemaDetailDrawerStateSchema>

export interface CalculationConfig {
  weights: {
    usageRate: number
    renewalApprovalRate: number
    abnormalCallCount: number
    severityScore: number
    historicalFrequency: number
    processingDeadlineHours: number
    evidenceCompleteness: number
  }
  thresholds: {
    critical: number
    high: number
    medium: number
    low: number
  }
  version: string
}
