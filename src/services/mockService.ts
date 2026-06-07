import type {
  SandboxApp,
  TestCredential,
  CallSample,
  RenewalApplication,
  AbnormalCall,
  DeveloperNote,
  RuleConfig,
  ExceptionRecord,
  CalculationConfig,
  ImportPreview,
  ImportStatus
} from '@/types'

const STORAGE_KEYS = {
  SANDBOX_APPS: 'sandbox_apps',
  CREDENTIALS: 'credentials',
  CALL_SAMPLES: 'call_samples',
  RENEWALS: 'renewals',
  ABNORMAL_CALLS: 'abnormal_calls',
  DEVELOPER_NOTES: 'developer_notes',
  RULE_CONFIGS: 'rule_configs',
  EXCEPTIONS: 'exceptions',
  INITIALIZED: 'seed_initialized'
}

function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

function delay(ms = 100): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}

function getFromStorage<T>(key: string): T[] {
  try {
    const data = localStorage.getItem(key)
    return data ? JSON.parse(data) : []
  } catch {
    return []
  }
}

function saveToStorage<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data))
}

export const seedData = {
  sandboxApps: [
    { id: 'app-001', code: 'SAPI-PAYMENT-001', name: '聚合支付沙箱应用', owner: '张明辉', status: 'active', createdAt: '2025-11-15T08:30:00Z', updatedAt: '2026-05-20T14:22:00Z', description: '用于第三方支付接口对接测试的沙箱环境', contactEmail: 'zhangmh@company.com', environment: 'sandbox', tier: 'premium' },
    { id: 'app-002', code: 'SAPI-AUTH-002', name: 'OAuth2认证服务测试', owner: '李芳华', status: 'active', createdAt: '2025-12-01T10:15:00Z', updatedAt: '2026-05-18T09:45:00Z', description: 'OAuth2授权码模式测试应用', contactEmail: 'lifh@company.com', environment: 'sandbox', tier: 'enterprise' },
    { id: 'app-003', code: 'SAPI-SMS-003', name: '短信网关压力测试', owner: '王建国', status: 'suspended', createdAt: '2026-01-10T14:00:00Z', updatedAt: '2026-05-15T16:30:00Z', description: '短信接口并发压力测试项目', contactEmail: 'wangjg@company.com', environment: 'sandbox', tier: 'basic' },
    { id: 'app-004', code: 'SAPI-CLOUD-004', name: '云存储上传测试', owner: '陈晓燕', status: 'active', createdAt: '2026-02-20T09:00:00Z', updatedAt: '2026-05-22T11:10:00Z', description: '大文件分片上传与断点续传测试', contactEmail: 'chenxy@company.com', environment: 'sandbox', tier: 'premium' },
    { id: 'app-005', code: 'SAPI-VIDEO-005', name: '视频转码服务测试', owner: '刘德志', status: 'inactive', createdAt: '2026-03-05T11:30:00Z', updatedAt: '2026-04-28T15:20:00Z', description: '视频格式转换与码率调整测试', contactEmail: 'liudz@company.com', environment: 'sandbox', tier: 'basic' },
    { id: 'app-006', code: 'SAPI-MAP-006', name: '地图定位服务集成', owner: '赵文强', status: 'active', createdAt: '2026-03-15T08:45:00Z', updatedAt: '2026-05-21T10:00:00Z', description: '高德地图Web服务API对接测试', contactEmail: 'zhaowq@company.com', environment: 'sandbox', tier: 'premium' },
    { id: 'app-007', code: 'SAPI-IM-007', name: '即时通讯长连接测试', owner: '孙丽娜', status: 'archived', createdAt: '2025-10-20T13:00:00Z', updatedAt: '2026-05-10T17:45:00Z', description: 'WebSocket长连接稳定性测试', contactEmail: 'sunln@company.com', environment: 'sandbox', tier: 'enterprise' },
    { id: 'app-008', code: 'SAPI-PUSH-008', name: '消息推送服务测试', owner: '周海涛', status: 'active', createdAt: '2026-04-01T10:20:00Z', updatedAt: '2026-05-23T08:30:00Z', description: '个推与极光推送服务对比测试', contactEmail: 'zhouht@company.com', environment: 'sandbox', tier: 'basic' },
    { id: 'app-009', code: 'SAPI-SEARCH-009', name: '全文检索服务测试', owner: '吴小燕', status: 'active', createdAt: '2026-04-10T14:15:00Z', updatedAt: '2026-05-19T12:00:00Z', description: 'Elasticsearch查询性能与相关性测试', contactEmail: 'wuxy@company.com', environment: 'sandbox', tier: 'premium' },
    { id: 'app-010', code: 'SAPI-EMAIL-010', name: '企业邮箱服务集成', owner: '郑凯文', status: 'pending_review', createdAt: '2026-05-20T09:00:00Z', updatedAt: '2026-05-20T09:00:00Z', description: 'SMTP与IMAP协议测试应用', contactEmail: 'zhengkw@company.com', environment: 'sandbox', tier: 'basic' }
  ] as SandboxApp[],
  credentials: [
    { id: 'cred-001', credentialId: 'CK-SAND-PAY-2025-001', type: 'api_key', batchId: 'batch-2025-Q4-001', priority: 'critical', status: 'active', sandboxAppId: 'app-001', keyHash: 'sha256:a1b2c3d4e5f6...', permissions: ['payment.query', 'payment.refund', 'payment.transfer'], rateLimit: 1000, expiresAt: '2026-12-31T23:59:59Z', lastUsedAt: '2026-05-23T10:30:00Z', usageCount: 15420, remark: '生产级支付测试凭证', createdAt: '2025-11-15T08:45:00Z', updatedAt: '2026-05-20T14:22:00Z' },
    { id: 'cred-002', credentialId: 'CK-SAND-AUTH-2025-002', type: 'oauth2', batchId: 'batch-2025-Q4-002', priority: 'high', status: 'active', sandboxAppId: 'app-002', keyHash: 'sha256:f6e5d4c3b2a1...', permissions: ['auth.userinfo', 'auth.token', 'auth.refresh'], rateLimit: 500, expiresAt: '2026-06-30T23:59:59Z', lastUsedAt: '2026-05-22T16:45:00Z', usageCount: 8932, remark: 'OAuth2授权测试主凭证', createdAt: '2025-12-01T10:30:00Z', updatedAt: '2026-05-18T09:45:00Z' },
    { id: 'cred-003', credentialId: 'CK-SAND-SMS-2026-003', type: 'api_key', batchId: 'batch-2026-Q1-001', priority: 'medium', status: 'suspended', sandboxAppId: 'app-003', keyHash: 'sha256:1a2b3c4d5e6f...', permissions: ['sms.send', 'sms.template'], rateLimit: 100, expiresAt: '2026-03-31T23:59:59Z', lastUsedAt: '2026-05-10T08:20:00Z', usageCount: 4521, remark: '因异常调用暂停使用', createdAt: '2026-01-10T14:15:00Z', updatedAt: '2026-05-15T16:30:00Z' },
    { id: 'cred-004', credentialId: 'CK-SAND-STORAGE-2026-004', type: 'custom', batchId: 'batch-2026-Q1-002', priority: 'high', status: 'active', sandboxAppId: 'app-004', keyHash: 'sha256:abc123def456...', permissions: ['storage.upload', 'storage.download', 'storage.delete'], rateLimit: 200, expiresAt: '2026-08-15T23:59:59Z', lastUsedAt: '2026-05-23T09:15:00Z', usageCount: 6789, remark: '大文件存储测试凭证', createdAt: '2026-02-20T09:15:00Z', updatedAt: '2026-05-22T11:10:00Z' },
    { id: 'cred-005', credentialId: 'CK-SAND-VIDEO-2026-005', type: 'jwt', batchId: 'batch-2026-Q1-003', priority: 'low', status: 'expired', sandboxAppId: 'app-005', keyHash: 'sha256:xyz789uvw012...', permissions: ['video.transcode', 'video.merge'], rateLimit: 50, expiresAt: '2026-04-30T23:59:59Z', lastUsedAt: '2026-04-15T14:30:00Z', usageCount: 1234, remark: '视频转码测试凭证已过期', createdAt: '2026-03-05T11:45:00Z', updatedAt: '2026-04-28T15:20:00Z' },
    { id: 'cred-006', credentialId: 'CK-SAND-MAP-2026-006', type: 'api_key', batchId: 'batch-2026-Q1-004', priority: 'medium', status: 'active', sandboxAppId: 'app-006', keyHash: 'sha256:map123loc456...', permissions: ['map.geocoding', 'map.direction', 'map.search'], rateLimit: 300, expiresAt: '2026-09-30T23:59:59Z', lastUsedAt: '2026-05-21T15:00:00Z', usageCount: 5678, remark: '地图服务测试凭证', createdAt: '2026-03-15T09:00:00Z', updatedAt: '2026-05-21T10:00:00Z' },
    { id: 'cred-007', credentialId: 'CK-SAND-WS-2025-007', type: 'custom', batchId: 'batch-2025-Q3-001', priority: 'high', status: 'revoked', sandboxAppId: 'app-007', keyHash: 'sha256:ws2025test001...', permissions: ['ws.connect', 'ws.message', 'ws.heartbeat'], rateLimit: 1000, expiresAt: '2026-01-31T23:59:59Z', lastUsedAt: '2026-05-08T11:20:00Z', usageCount: 23456, remark: '已归档废弃凭证', createdAt: '2025-10-20T13:15:00Z', updatedAt: '2026-05-10T17:45:00Z' },
    { id: 'cred-008', credentialId: 'CK-SAND-PUSH-2026-008', type: 'api_key', batchId: 'batch-2026-Q2-001', priority: 'low', status: 'pending_review', sandboxAppId: 'app-008', keyHash: 'sha256:push2026test...', permissions: ['push.send', 'push.batch'], rateLimit: 200, expiresAt: '2026-07-31T23:59:59Z', lastUsedAt: undefined, usageCount: 0, remark: '新发放凭证待复核', createdAt: '2026-04-01T10:30:00Z', updatedAt: '2026-05-23T08:30:00Z' },
    { id: 'cred-009', credentialId: 'CK-SAND-SEARCH-2026-009', type: 'api_key', batchId: 'batch-2026-Q2-002', priority: 'medium', status: 'active', sandboxAppId: 'app-009', keyHash: 'sha256:es2026search...', permissions: ['search.query', 'search.agg', 'search.scroll'], rateLimit: 400, expiresAt: '2026-10-31T23:59:59Z', lastUsedAt: '2026-05-22T18:00:00Z', usageCount: 3456, remark: '全文检索测试凭证', createdAt: '2026-04-10T14:30:00Z', updatedAt: '2026-05-19T12:00:00Z' },
    { id: 'cred-010', credentialId: 'CK-SAND-EMAIL-2026-010', type: 'api_key', batchId: 'batch-2026-Q2-003', priority: 'low', status: 'active', sandboxAppId: 'app-010', keyHash: 'sha256:email2026box...', permissions: ['email.send', 'email.receive'], rateLimit: 100, expiresAt: '2026-11-30T23:59:59Z', lastUsedAt: '2026-05-21T10:00:00Z', usageCount: 890, remark: '企业邮箱测试凭证', createdAt: '2026-05-20T09:15:00Z', updatedAt: '2026-05-20T09:15:00Z' },
    { id: 'cred-011', credentialId: 'CK-SAND-PAY-2026-011', type: 'api_key', batchId: 'batch-2026-Q2-004', priority: 'high', status: 'active', sandboxAppId: 'app-001', keyHash: 'sha256:pay2026renew...', permissions: ['payment.query', 'payment.refund'], rateLimit: 800, expiresAt: '2026-12-31T23:59:59Z', lastUsedAt: '2026-05-23T08:00:00Z', usageCount: 3210, remark: '支付凭证续期', createdAt: '2026-05-15T11:00:00Z', updatedAt: '2026-05-15T11:00:00Z' },
    { id: 'cred-012', credentialId: 'CK-SAND-AUTH-2026-012', type: 'oauth2', batchId: 'batch-2026-Q2-005', priority: 'critical', status: 'active', sandboxAppId: 'app-002', keyHash: 'sha256:oauth2026v2...', permissions: ['auth.userinfo', 'auth.token', 'auth.refresh', 'auth.revoke'], rateLimit: 1000, expiresAt: '2027-05-31T23:59:59Z', lastUsedAt: '2026-05-23T10:45:00Z', usageCount: 12567, remark: '认证服务升级凭证', createdAt: '2026-05-10T14:00:00Z', updatedAt: '2026-05-10T14:00:00Z' }
  ] as TestCredential[],
  callSamples: [
    { id: 'sample-001', ruleCode: 'RATE-LIMIT-DEFAULT', threshold: 100, weight: 1.0, effectiveFrom: '2025-01-01T00:00:00Z', effectiveTo: undefined, description: '默认速率限制规则', category: 'rate_limit', tags: ['default', 'global'], createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
    { id: 'sample-002', ruleCode: 'RATE-LIMIT-PREMIUM', threshold: 500, weight: 1.5, effectiveFrom: '2025-06-01T00:00:00Z', effectiveTo: undefined, description: 'Premium级别速率限制', category: 'rate_limit', tags: ['premium', 'tiered'], createdAt: '2025-06-01T00:00:00Z', updatedAt: '2025-06-01T00:00:00Z' },
    { id: 'sample-003', ruleCode: 'QUOTA-MONTHLY-BASIC', threshold: 10000, weight: 1.0, effectiveFrom: '2025-01-01T00:00:00Z', effectiveTo: undefined, description: 'Basic套餐月度配额', category: 'quota', tags: ['basic', 'monthly'], createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
    { id: 'sample-004', ruleCode: 'QUOTA-MONTHLY-PREMIUM', threshold: 100000, weight: 1.2, effectiveFrom: '2025-01-01T00:00:00Z', effectiveTo: undefined, description: 'Premium套餐月度配额', category: 'quota', tags: ['premium', 'monthly'], createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
    { id: 'sample-005', ruleCode: 'BURST-TRAFFIC-ALERT', threshold: 300, weight: 2.0, effectiveFrom: '2025-03-01T00:00:00Z', effectiveTo: undefined, description: '流量突增告警阈值', category: 'alert', tags: ['burst', 'alert'], createdAt: '2025-03-01T00:00:00Z', updatedAt: '2025-03-01T00:00:00Z' },
    { id: 'sample-006', ruleCode: 'ERROR-RATE-CRITICAL', threshold: 5, weight: 2.5, effectiveFrom: '2025-02-01T00:00:00Z', effectiveTo: undefined, description: '错误率临界告警', category: 'alert', tags: ['error', 'critical'], createdAt: '2025-02-01T00:00:00Z', updatedAt: '2025-02-01T00:00:00Z' },
    { id: 'sample-007', ruleCode: 'AUTH-FAILURE-LOCKOUT', threshold: 10, weight: 1.8, effectiveFrom: '2025-04-01T00:00:00Z', effectiveTo: undefined, description: '认证失败锁定阈值', category: 'security', tags: ['auth', 'security'], createdAt: '2025-04-01T00:00:00Z', updatedAt: '2025-04-01T00:00:00Z' },
    { id: 'sample-008', ruleCode: 'CONCURRENT-CONNECTION-MAX', threshold: 50, weight: 1.5, effectiveFrom: '2025-05-01T00:00:00Z', effectiveTo: undefined, description: '最大并发连接数', category: 'connection', tags: ['concurrent', 'connection'], createdAt: '2025-05-01T00:00:00Z', updatedAt: '2025-05-01T00:00:00Z' },
    { id: 'sample-009', ruleCode: 'DATA-VOLUME-DAILY', threshold: 1024, weight: 1.0, effectiveFrom: '2025-01-01T00:00:00Z', effectiveTo: undefined, description: '日数据量传输限制(MB)', category: 'volume', tags: ['daily', 'volume'], createdAt: '2025-01-01T00:00:00Z', updatedAt: '2025-01-01T00:00:00Z' },
    { id: 'sample-010', ruleCode: 'LATENCY-P95-WARNING', threshold: 500, weight: 1.3, effectiveFrom: '2025-07-01T00:00:00Z', effectiveTo: undefined, description: 'P95延迟告警阈值(ms)', category: 'performance', tags: ['latency', 'p95'], createdAt: '2025-07-01T00:00:00Z', updatedAt: '2025-07-01T00:00:00Z' }
  ] as CallSample[],
  exceptions: [
    { id: 'exc-001', name: '凭证长期未用-支付服务', owner: '张明辉', status: 'pending_evidence', type: 'unused', severity: 'high', sandboxAppId: 'app-001', credentialId: 'cred-001', description: '支付凭证超过30天未使用', assignee: '李芳华', deadline: '2026-05-30T23:59:59Z', resolvedAt: undefined, createdAt: '2026-05-15T10:00:00Z', updatedAt: '2026-05-22T14:30:00Z' },
    { id: 'exc-002', name: '异常调用暴增-短信网关', owner: '王建国', status: 'open', type: 'burst', severity: 'critical', sandboxAppId: 'app-003', credentialId: 'cred-003', description: '单小时调用量突增800%', assignee: '赵文强', deadline: '2026-05-25T23:59:59Z', resolvedAt: undefined, createdAt: '2026-05-15T08:00:00Z', updatedAt: '2026-05-15T16:30:00Z' },
    { id: 'exc-003', name: '测试环境配置不完整', owner: '刘德志', status: 'in_progress', type: 'misconfig', severity: 'medium', sandboxAppId: 'app-005', credentialId: 'cred-005', description: '视频转码服务缺少必要参数配置', assignee: '陈晓燕', deadline: '2026-05-28T23:59:59Z', resolvedAt: undefined, createdAt: '2026-05-10T11:00:00Z', updatedAt: '2026-05-20T09:15:00Z' },
    { id: 'exc-004', name: '配额超限-云存储服务', owner: '陈晓燕', status: 'resolved', type: 'quota_exceeded', severity: 'high', sandboxAppId: 'app-004', credentialId: 'cred-004', description: '月度存储配额已用尽', assignee: '孙丽娜', deadline: '2026-05-20T23:59:59Z', resolvedAt: '2026-05-18T15:30:00Z', createdAt: '2026-05-12T14:00:00Z', updatedAt: '2026-05-18T15:30:00Z' },
    { id: 'exc-005', name: '认证失败频发', owner: '李芳华', status: 'closed', type: 'auth_failure', severity: 'medium', sandboxAppId: 'app-002', credentialId: 'cred-002', description: 'OAuth token刷新失败率超过阈值', assignee: '周海涛', deadline: '2026-05-15T23:59:59Z', resolvedAt: '2026-05-14T10:00:00Z', createdAt: '2026-05-08T09:00:00Z', updatedAt: '2026-05-14T10:00:00Z' },
    { id: 'exc-006', name: '凭证长期未用-地图服务', owner: '赵文强', status: 'open', type: 'unused', severity: 'low', sandboxAppId: 'app-006', credentialId: 'cred-006', description: '地图服务凭证超过60天无调用', assignee: '吴小燕', deadline: '2026-06-05T23:59:59Z', resolvedAt: undefined, createdAt: '2026-05-20T10:00:00Z', updatedAt: '2026-05-21T10:00:00Z' },
    { id: 'exc-007', name: '并发连接超限', owner: '孙丽娜', status: 'in_progress', type: 'burst', severity: 'high', sandboxAppId: 'app-007', credentialId: 'cred-007', description: 'WebSocket连接数超出许可上限', assignee: '郑凯文', deadline: '2026-05-26T23:59:59Z', resolvedAt: undefined, createdAt: '2026-05-08T15:00:00Z', updatedAt: '2026-05-10T17:45:00Z' },
    { id: 'exc-008', name: '推送服务响应延迟', owner: '周海涛', status: 'open', type: 'misconfig', severity: 'medium', sandboxAppId: 'app-008', credentialId: 'cred-008', description: '消息推送平均延迟超过3秒', assignee: '张明辉', deadline: '2026-05-29T23:59:59Z', resolvedAt: undefined, createdAt: '2026-05-18T11:00:00Z', updatedAt: '2026-05-23T08:30:00Z' },
    { id: 'exc-009', name: '搜索服务查询超时', owner: '吴小燕', status: 'pending_evidence', type: 'quota_exceeded', severity: 'high', sandboxAppId: 'app-009', credentialId: 'cred-009', description: '复杂查询导致服务超时', assignee: '王建国', deadline: '2026-05-31T23:59:59Z', resolvedAt: undefined, createdAt: '2026-05-19T14:00:00Z', updatedAt: '2026-05-22T16:00:00Z' },
    { id: 'exc-010', name: '新应用缺乏测试记录', owner: '郑凯文', status: 'open', type: 'unused', severity: 'info', sandboxAppId: 'app-010', credentialId: 'cred-010', description: '企业邮箱服务尚无实际调用', assignee: '刘德志', deadline: '2026-06-10T23:59:59Z', resolvedAt: undefined, createdAt: '2026-05-20T09:00:00Z', updatedAt: '2026-05-20T09:00:00Z' }
  ] as ExceptionRecord[],
  renewals: [
    { id: 'renew-001', evidenceId: 'ev-001', source: 'auto', summary: '支付API凭证续期申请-正常使用', attachmentName: 'payment_usage_report_q1.pdf', collectedAt: '2026-05-10T08:00:00Z', confirmedBy: '张明辉', confirmedAt: '2026-05-12T10:00:00Z', status: 'approved', reason: '业务需求持续使用', reviewComment: '该凭证为生产环境对接必需', reviewedBy: '李芳华', reviewedAt: '2026-05-12T14:00:00Z', createdAt: '2026-05-10T08:00:00Z', updatedAt: '2026-05-12T14:00:00Z' },
    { id: 'renew-002', evidenceId: 'ev-002', source: 'manual', summary: 'OAuth2服务凭证续期-安全升级', attachmentName: 'oauth2_security_review.docx', collectedAt: '2026-05-08T09:30:00Z', confirmedBy: '李芳华', confirmedAt: '2026-05-09T11:00:00Z', status: 'approved', reason: '安全协议版本升级需要', reviewComment: '符合安全规范要求', reviewedBy: '赵文强', reviewedAt: '2026-05-09T15:00:00Z', createdAt: '2026-05-08T09:30:00Z', updatedAt: '2026-05-09T15:00:00Z' },
    { id: 'renew-003', evidenceId: 'ev-003', source: 'auto', summary: '短信网关凭证续期-异常暂停后', attachmentName: 'sms_recovery_plan.pdf', collectedAt: '2026-05-14T10:00:00Z', confirmedBy: undefined, confirmedAt: undefined, status: 'pending', reason: '需要复核异常原因', reviewComment: undefined, reviewedBy: undefined, reviewedAt: undefined, createdAt: '2026-05-14T10:00:00Z', updatedAt: '2026-05-14T10:00:00Z' },
    { id: 'renew-004', evidenceId: 'ev-004', source: 'scheduled', summary: '云存储凭证续期-配额调整', attachmentName: 'storage_expansion_request.xlsx', collectedAt: '2026-05-15T14:00:00Z', confirmedBy: '陈晓燕', confirmedAt: '2026-05-16T09:00:00Z', status: 'approved', reason: '业务增长需要更多存储空间', reviewComment: '已核实配额使用情况', reviewedBy: '孙丽娜', reviewedAt: '2026-05-16T11:00:00Z', createdAt: '2026-05-15T14:00:00Z', updatedAt: '2026-05-16T11:00:00Z' },
    { id: 'renew-005', evidenceId: 'ev-005', source: 'manual', summary: '视频转码凭证续期-项目延期', attachmentName: 'video_project_extension.pdf', collectedAt: '2026-04-25T10:00:00Z', confirmedBy: undefined, confirmedAt: undefined, status: 'rejected', reason: '测试项目已结束', reviewComment: '该凭证关联应用已Inactive', reviewedBy: '陈晓燕', reviewedAt: '2026-04-26T14:00:00Z', createdAt: '2026-04-25T10:00:00Z', updatedAt: '2026-04-26T14:00:00Z' },
    { id: 'renew-006', evidenceId: 'ev-006', source: 'auto', summary: '地图服务凭证续期-常规', attachmentName: 'map_api_usage_stats.xlsx', collectedAt: '2026-05-18T08:00:00Z', confirmedBy: '赵文强', confirmedAt: '2026-05-19T10:00:00Z', status: 'approved', reason: '正常使用续期', reviewComment: '使用情况正常', reviewedBy: '吴小燕', reviewedAt: '2026-05-19T12:00:00Z', createdAt: '2026-05-18T08:00:00Z', updatedAt: '2026-05-19T12:00:00Z' },
    { id: 'renew-007', evidenceId: 'ev-007', source: 'scheduled', summary: '推送服务凭证续期-新功能测试', attachmentName: 'push_new_feature_plan.pdf', collectedAt: '2026-05-22T09:00:00Z', confirmedBy: undefined, confirmedAt: undefined, status: 'pending', reason: '待核实新功能测试计划', reviewComment: undefined, reviewedBy: undefined, reviewedAt: undefined, createdAt: '2026-05-22T09:00:00Z', updatedAt: '2026-05-22T09:00:00Z' },
    { id: 'renew-008', evidenceId: 'ev-008', source: 'auto', summary: '全文检索凭证续期-性能优化', attachmentName: 'search_performance_report.pdf', collectedAt: '2026-05-20T11:00:00Z', confirmedBy: '吴小燕', confirmedAt: '2026-05-21T09:00:00Z', status: 'approved', reason: '查询性能优化需要', reviewComment: '已评估优化效果', reviewedBy: '郑凯文', reviewedAt: '2026-05-21T11:00:00Z', createdAt: '2026-05-20T11:00:00Z', updatedAt: '2026-05-21T11:00:00Z' },
    { id: 'renew-009', evidenceId: 'ev-009', source: 'manual', summary: '企业邮箱凭证激活确认', attachmentName: 'email_service_test_log.xlsx', collectedAt: '2026-05-21T10:00:00Z', confirmedBy: undefined, confirmedAt: undefined, status: 'pending', reason: '首次激活待复核', reviewComment: undefined, reviewedBy: undefined, reviewedAt: undefined, createdAt: '2026-05-21T10:00:00Z', updatedAt: '2026-05-21T10:00:00Z' },
    { id: 'renew-010', evidenceId: 'ev-010', source: 'auto', summary: '支付凭证续期-版本升级', attachmentName: 'payment_v3_migration_guide.pdf', collectedAt: '2026-05-14T15:00:00Z', confirmedBy: '张明辉', confirmedAt: '2026-05-15T09:00:00Z', status: 'approved', reason: 'API版本迁移需要', reviewComment: '迁移计划已审批', reviewedBy: '周海涛', reviewedAt: '2026-05-15T11:00:00Z', createdAt: '2026-05-14T15:00:00Z', updatedAt: '2026-05-15T11:00:00Z' }
  ] as RenewalApplication[],
  abnormalCalls: [
    { id: 'abn-001', metricName: 'hourly_request_count', statisticWindow: 'hourly', currentValue: 8500, targetValue: 1000, threshold: 1200, trend: 'up', explanation: '支付回调接口被刷', sandboxAppId: 'app-001', credentialId: 'cred-001', severity: 'critical', status: 'open', riskGroupId: 'RG-001', occurredAt: '2026-05-23T09:00:00Z', resolvedAt: undefined, createdAt: '2026-05-23T09:30:00Z', updatedAt: '2026-05-23T09:30:00Z' },
    { id: 'abn-002', metricName: 'error_rate', statisticWindow: 'hourly', currentValue: 15.5, targetValue: 1.0, threshold: 5.0, trend: 'up', explanation: '认证服务返回大量401错误', sandboxAppId: 'app-002', credentialId: 'cred-002', severity: 'high', status: 'in_progress', riskGroupId: undefined, occurredAt: '2026-05-22T14:00:00Z', resolvedAt: undefined, createdAt: '2026-05-22T14:30:00Z', updatedAt: '2026-05-22T16:00:00Z' },
    { id: 'abn-003', metricName: 'sms_send_count', statisticWindow: 'daily', currentValue: 50000, targetValue: 5000, threshold: 6000, trend: 'up', explanation: '短信接口遭恶意调用', sandboxAppId: 'app-003', credentialId: 'cred-003', severity: 'critical', status: 'open', riskGroupId: 'RG-002', occurredAt: '2026-05-15T02:00:00Z', resolvedAt: undefined, createdAt: '2026-05-15T08:00:00Z', updatedAt: '2026-05-15T16:30:00Z' },
    { id: 'abn-004', metricName: 'storage_bandwidth', statisticWindow: 'daily', currentValue: 850, targetValue: 500, threshold: 600, trend: 'up', explanation: '大文件下载导致带宽激增', sandboxAppId: 'app-004', credentialId: 'cred-004', severity: 'medium', status: 'resolved', riskGroupId: undefined, occurredAt: '2026-05-12T10:00:00Z', resolvedAt: '2026-05-12T18:00:00Z', createdAt: '2026-05-12T10:30:00Z', updatedAt: '2026-05-12T18:00:00Z' },
    { id: 'abn-005', metricName: 'concurrent_connections', statisticWindow: 'hourly', currentValue: 120, targetValue: 50, threshold: 60, trend: 'up', explanation: '长连接未及时释放', sandboxAppId: 'app-007', credentialId: 'cred-007', severity: 'high', status: 'in_progress', riskGroupId: undefined, occurredAt: '2026-05-08T15:00:00Z', resolvedAt: undefined, createdAt: '2026-05-08T15:30:00Z', updatedAt: '2026-05-10T17:45:00Z' },
    { id: 'abn-006', metricName: 'push_delivery_latency', statisticWindow: 'daily', currentValue: 5500, targetValue: 1000, threshold: 2000, trend: 'up', explanation: '推送服务队列积压', sandboxAppId: 'app-008', credentialId: 'cred-008', severity: 'medium', status: 'open', riskGroupId: undefined, occurredAt: '2026-05-22T20:00:00Z', resolvedAt: undefined, createdAt: '2026-05-23T08:00:00Z', updatedAt: '2026-05-23T08:30:00Z' },
    { id: 'abn-007', metricName: 'search_query_timeout', statisticWindow: 'daily', currentValue: 28, targetValue: 5, threshold: 10, trend: 'up', explanation: '复杂聚合查询超时', sandboxAppId: 'app-009', credentialId: 'cred-009', severity: 'high', status: 'open', riskGroupId: undefined, occurredAt: '2026-05-22T15:00:00Z', resolvedAt: undefined, createdAt: '2026-05-22T16:00:00Z', updatedAt: '2026-05-22T16:00:00Z' },
    { id: 'abn-008', metricName: 'auth_token_refresh_failure', statisticWindow: 'hourly', currentValue: 45, targetValue: 2, threshold: 10, trend: 'down', explanation: 'Token过期策略调整后恢复', sandboxAppId: 'app-002', credentialId: 'cred-002', severity: 'medium', status: 'resolved', riskGroupId: undefined, occurredAt: '2026-05-05T10:00:00Z', resolvedAt: '2026-05-05T14:00:00Z', createdAt: '2026-05-05T10:30:00Z', updatedAt: '2026-05-05T14:00:00Z' }
  ] as AbnormalCall[],
  developerNotes: [
    { id: 'note-001', operator: '张明辉', action: 'update', previousState: 'active', newState: 'active', reason: '更新凭证权限范围', timestamp: '2026-05-20T14:22:00Z', sandboxAppId: 'app-001', credentialId: 'cred-001', metadata: { field: 'permissions', added: ['payment.transfer'] }, createdAt: '2026-05-20T14:22:00Z' },
    { id: 'note-002', operator: '李芳华', action: 'approve', previousState: 'pending', newState: 'approved', reason: 'OAuth2凭证续期审批通过', timestamp: '2026-05-09T15:00:00Z', sandboxAppId: 'app-002', credentialId: 'cred-002', metadata: { renewalId: 'renew-002' }, createdAt: '2026-05-09T15:00:00Z' },
    { id: 'note-003', operator: '王建国', action: 'suspend', previousState: 'active', newState: 'suspended', reason: '异常调用暴增，临时暂停', timestamp: '2026-05-15T16:30:00Z', sandboxAppId: 'app-003', credentialId: 'cred-003', metadata: { exceptionId: 'exc-002' }, createdAt: '2026-05-15T16:30:00Z' },
    { id: 'note-004', operator: '陈晓燕', action: 'create', previousState: undefined, newState: 'active', reason: '创建云存储测试凭证', timestamp: '2026-02-20T09:15:00Z', sandboxAppId: 'app-004', credentialId: 'cred-004', metadata: { batchId: 'batch-2026-Q1-002' }, createdAt: '2026-02-20T09:15:00Z' },
    { id: 'note-005', operator: '刘德志', action: 'update', previousState: 'active', newState: 'inactive', reason: '测试项目暂停', timestamp: '2026-04-28T15:20:00Z', sandboxAppId: 'app-005', credentialId: 'cred-005', metadata: {}, createdAt: '2026-04-28T15:20:00Z' },
    { id: 'note-006', operator: '赵文强', action: 'update', previousState: 'active', newState: 'active', reason: '地图服务升级API版本', timestamp: '2026-05-21T10:00:00Z', sandboxAppId: 'app-006', credentialId: 'cred-006', metadata: { version: 'v3' }, createdAt: '2026-05-21T10:00:00Z' },
    { id: 'note-007', operator: '孙丽娜', action: 'archive', previousState: 'active', newState: 'archived', reason: 'WebSocket测试项目归档', timestamp: '2026-05-10T17:45:00Z', sandboxAppId: 'app-007', credentialId: 'cred-007', metadata: { retentionDays: 90 }, createdAt: '2026-05-10T17:45:00Z' },
    { id: 'note-008', operator: '周海涛', action: 'create', previousState: undefined, newState: 'pending_review', reason: '新申请推送服务测试凭证', timestamp: '2026-04-01T10:30:00Z', sandboxAppId: 'app-008', credentialId: 'cred-008', metadata: { batchId: 'batch-2026-Q2-001' }, createdAt: '2026-04-01T10:30:00Z' },
    { id: 'note-009', operator: '吴小燕', action: 'update', previousState: 'active', newState: 'active', reason: '优化搜索查询策略', timestamp: '2026-05-19T12:00:00Z', sandboxAppId: 'app-009', credentialId: 'cred-009', metadata: { optimizationType: 'index_rebuild' }, createdAt: '2026-05-19T12:00:00Z' },
    { id: 'note-010', operator: '郑凯文', action: 'create', previousState: undefined, newState: 'active', reason: '企业邮箱服务新应用注册', timestamp: '2026-05-20T09:15:00Z', sandboxAppId: 'app-010', credentialId: 'cred-010', metadata: { batchId: 'batch-2026-Q2-003' }, createdAt: '2026-05-20T09:15:00Z' },
    { id: 'note-011', operator: '张明辉', action: 'create', previousState: undefined, newState: 'active', reason: '支付凭证续期发放', timestamp: '2026-05-15T11:00:00Z', sandboxAppId: 'app-001', credentialId: 'cred-011', metadata: { renewalOf: 'cred-001' }, createdAt: '2026-05-15T11:00:00Z' },
    { id: 'note-012', operator: '李芳华', action: 'create', previousState: undefined, newState: 'active', reason: 'OAuth2认证服务升级凭证', timestamp: '2026-05-10T14:00:00Z', sandboxAppId: 'app-002', credentialId: 'cred-012', metadata: { version: 'oauth2-v2', scope: ['auth.userinfo', 'auth.token', 'auth.refresh', 'auth.revoke'] }, createdAt: '2026-05-10T14:00:00Z' },
    { id: 'note-013', operator: '赵文强', action: 'reject', previousState: 'pending', newState: 'rejected', reason: '异常原因未核实清楚', timestamp: '2026-05-16T10:00:00Z', sandboxAppId: undefined, credentialId: undefined, metadata: { renewalId: 'renew-003', rejectionReason: '需补充异常调查报告' }, createdAt: '2026-05-16T10:00:00Z' },
    { id: 'note-014', operator: '陈晓燕', action: 'resolve', previousState: 'open', newState: 'resolved', reason: '配额超限问题已解决-临时提升配额', timestamp: '2026-05-18T15:30:00Z', sandboxAppId: 'app-004', credentialId: 'cred-004', metadata: { exceptionId: 'exc-004', resolution: 'quota_increase' }, createdAt: '2026-05-18T15:30:00Z' },
    { id: 'note-015', operator: '周海涛', action: 'export', previousState: undefined, newState: undefined, reason: '导出本月凭证使用报告', timestamp: '2026-05-01T09:00:00Z', sandboxAppId: undefined, credentialId: undefined, metadata: { reportType: 'monthly_usage', format: 'xlsx' }, createdAt: '2026-05-01T09:00:00Z' }
  ] as DeveloperNote[],
  ruleConfigs: [
    { id: 'rule-001', batchNumber: 'BATCH-2025-Q4-001', importSource: 'manual', validationResult: 'success', errorCount: 0, successCount: 15, snapshotVersion: 'v1.0.2025Q4', config: { rateLimitRules: true, quotaAlerts: true, autoSuspend: false }, createdBy: '张明辉', createdAt: '2025-10-01T10:00:00Z', updatedAt: '2025-10-01T10:00:00Z' },
    { id: 'rule-002', batchNumber: 'BATCH-2026-Q1-001', importSource: 'csv_upload', validationResult: 'partial', errorCount: 3, successCount: 22, snapshotVersion: 'v1.1.2026Q1', config: { rateLimitRules: true, quotaAlerts: true, autoSuspend: true, burstProtection: true }, createdBy: '李芳华', createdAt: '2026-01-15T14:30:00Z', updatedAt: '2026-01-15T14:30:00Z' },
    { id: 'rule-003', batchNumber: 'BATCH-2026-Q2-001', importSource: 'api_sync', validationResult: 'success', errorCount: 0, successCount: 30, snapshotVersion: 'v1.2.2026Q2', config: { rateLimitRules: true, quotaAlerts: true, autoSuspend: true, burstProtection: true, authFailureLockout: true }, createdBy: '王建国', createdAt: '2026-04-01T09:00:00Z', updatedAt: '2026-04-01T09:00:00Z' },
    { id: 'rule-004', batchNumber: 'BATCH-2026-Q2-002', importSource: 'manual', validationResult: 'failed', errorCount: 8, successCount: 0, snapshotVersion: 'v1.2.2026Q2-failed', config: {}, createdBy: '陈晓燕', createdAt: '2026-05-10T11:00:00Z', updatedAt: '2026-05-10T11:00:00Z' }
  ] as RuleConfig[]
}

export const defaultCalculationConfig: CalculationConfig = {
  weights: { usageRate: 0.25, renewalApprovalRate: 0.20, abnormalCallCount: 0.20, severityScore: 0.15, historicalFrequency: 0.10, processingDeadlineHours: 0.05, evidenceCompleteness: 0.05 },
  thresholds: { critical: 80, high: 60, medium: 40, low: 20 },
  version: 'v1.0.2026Q2'
}

class MockService {
  private initialized = false
  async initialize(): Promise<void> {
    if (this.initialized) return
    const isInitialized = localStorage.getItem(STORAGE_KEYS.INITIALIZED)
    if (isInitialized === 'true') { this.initialized = true; return }
    this.loadSeedData()
    this.initialized = true
    localStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true')
  }
  private loadSeedData(): void {
    saveToStorage(STORAGE_KEYS.SANDBOX_APPS, seedData.sandboxApps)
    saveToStorage(STORAGE_KEYS.CREDENTIALS, seedData.credentials)
    saveToStorage(STORAGE_KEYS.CALL_SAMPLES, seedData.callSamples)
    saveToStorage(STORAGE_KEYS.EXCEPTIONS, seedData.exceptions)
    saveToStorage(STORAGE_KEYS.RENEWALS, seedData.renewals)
    saveToStorage(STORAGE_KEYS.ABNORMAL_CALLS, seedData.abnormalCalls)
    saveToStorage(STORAGE_KEYS.DEVELOPER_NOTES, seedData.developerNotes)
    saveToStorage(STORAGE_KEYS.RULE_CONFIGS, seedData.ruleConfigs)
  }
  async reset(): Promise<void> {
    localStorage.removeItem(STORAGE_KEYS.INITIALIZED)
    this.initialized = false
    Object.values(STORAGE_KEYS).forEach(key => localStorage.removeItem(key))
    await this.initialize()
  }
  async getSandboxApps(_filters?: Record<string, unknown>): Promise<SandboxApp[]> { await delay(); return getFromStorage<SandboxApp>(STORAGE_KEYS.SANDBOX_APPS) }
  async createSandboxApp(data: Omit<SandboxApp, 'id' | 'createdAt' | 'updatedAt'>): Promise<SandboxApp> { await delay(); const newApp: SandboxApp = { ...data, id: generateId('app'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; const apps = getFromStorage<SandboxApp>(STORAGE_KEYS.SANDBOX_APPS); apps.push(newApp); saveToStorage(STORAGE_KEYS.SANDBOX_APPS, apps); return newApp }
  async updateSandboxApp(id: string, data: Partial<SandboxApp>): Promise<SandboxApp> { await delay(); const apps = getFromStorage<SandboxApp>(STORAGE_KEYS.SANDBOX_APPS); const index = apps.findIndex(a => a.id === id); if (index === -1) throw new Error('Sandbox app not found'); apps[index] = { ...apps[index], ...data, updatedAt: new Date().toISOString() }; saveToStorage(STORAGE_KEYS.SANDBOX_APPS, apps); return apps[index] }
  async deleteSandboxApp(id: string): Promise<void> { await delay(); const apps = getFromStorage<SandboxApp>(STORAGE_KEYS.SANDBOX_APPS); saveToStorage(STORAGE_KEYS.SANDBOX_APPS, apps.filter(a => a.id !== id)) }
  async batchUpdateSandboxAppStatus(ids: string[], status: SandboxApp['status']): Promise<void> { await delay(300); const apps = getFromStorage<SandboxApp>(STORAGE_KEYS.SANDBOX_APPS); saveToStorage(STORAGE_KEYS.SANDBOX_APPS, apps.map(a => ids.includes(a.id) ? { ...a, status, updatedAt: new Date().toISOString() } : a)) }
  async getCredentials(_filters?: Record<string, unknown>): Promise<TestCredential[]> { await delay(); return getFromStorage<TestCredential>(STORAGE_KEYS.CREDENTIALS) }
  async createCredential(data: Omit<TestCredential, 'id' | 'createdAt' | 'updatedAt'>): Promise<TestCredential> { await delay(); const newCred: TestCredential = { ...data, id: generateId('cred'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; const creds = getFromStorage<TestCredential>(STORAGE_KEYS.CREDENTIALS); creds.push(newCred); saveToStorage(STORAGE_KEYS.CREDENTIALS, creds); return newCred }
  async updateCredential(id: string, data: Partial<TestCredential>): Promise<TestCredential> { await delay(); const creds = getFromStorage<TestCredential>(STORAGE_KEYS.CREDENTIALS); const index = creds.findIndex(c => c.id === id); if (index === -1) throw new Error('Credential not found'); creds[index] = { ...creds[index], ...data, updatedAt: new Date().toISOString() }; saveToStorage(STORAGE_KEYS.CREDENTIALS, creds); return creds[index] }
  async deleteCredential(id: string): Promise<void> { await delay(); const creds = getFromStorage<TestCredential>(STORAGE_KEYS.CREDENTIALS); saveToStorage(STORAGE_KEYS.CREDENTIALS, creds.filter(c => c.id !== id)) }
  async batchUpdateCredentialStatus(ids: string[], status: TestCredential['status']): Promise<void> { await delay(300); const creds = getFromStorage<TestCredential>(STORAGE_KEYS.CREDENTIALS); saveToStorage(STORAGE_KEYS.CREDENTIALS, creds.map(c => ids.includes(c.id) ? { ...c, status, updatedAt: new Date().toISOString() } : c)) }
  async renewCredential(id: string, _reason: string): Promise<TestCredential> { await delay(); const creds = getFromStorage<TestCredential>(STORAGE_KEYS.CREDENTIALS); const index = creds.findIndex(c => c.id === id); if (index === -1) throw new Error('Credential not found'); const newExpiresAt = new Date(); newExpiresAt.setFullYear(newExpiresAt.getFullYear() + 1); creds[index] = { ...creds[index], status: 'active', expiresAt: newExpiresAt.toISOString(), updatedAt: new Date().toISOString() }; saveToStorage(STORAGE_KEYS.CREDENTIALS, creds); return creds[index] }
  async getCallSamples(_filters?: Record<string, unknown>): Promise<CallSample[]> { await delay(); return getFromStorage<CallSample>(STORAGE_KEYS.CALL_SAMPLES) }
  async createCallSample(data: Omit<CallSample, 'id' | 'createdAt' | 'updatedAt'>): Promise<CallSample> { await delay(); const newSample: CallSample = { ...data, id: generateId('sample'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; const samples = getFromStorage<CallSample>(STORAGE_KEYS.CALL_SAMPLES); samples.push(newSample); saveToStorage(STORAGE_KEYS.CALL_SAMPLES, samples); return newSample }
  async updateCallSample(id: string, data: Partial<CallSample>): Promise<CallSample> { await delay(); const samples = getFromStorage<CallSample>(STORAGE_KEYS.CALL_SAMPLES); const index = samples.findIndex(s => s.id === id); if (index === -1) throw new Error('Call sample not found'); samples[index] = { ...samples[index], ...data, updatedAt: new Date().toISOString() }; saveToStorage(STORAGE_KEYS.CALL_SAMPLES, samples); return samples[index] }
  async deleteCallSample(id: string): Promise<void> { await delay(); const samples = getFromStorage<CallSample>(STORAGE_KEYS.CALL_SAMPLES); saveToStorage(STORAGE_KEYS.CALL_SAMPLES, samples.filter(s => s.id !== id)) }
  async getExceptions(_filters?: Record<string, unknown>): Promise<ExceptionRecord[]> { await delay(); return getFromStorage<ExceptionRecord>(STORAGE_KEYS.EXCEPTIONS) }
  async createException(data: Omit<ExceptionRecord, 'id' | 'createdAt' | 'updatedAt'>): Promise<ExceptionRecord> { await delay(); const newExc: ExceptionRecord = { ...data, id: generateId('exc'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; const excs = getFromStorage<ExceptionRecord>(STORAGE_KEYS.EXCEPTIONS); excs.push(newExc); saveToStorage(STORAGE_KEYS.EXCEPTIONS, excs); return newExc }
  async updateException(id: string, data: Partial<ExceptionRecord>): Promise<ExceptionRecord> { await delay(); const excs = getFromStorage<ExceptionRecord>(STORAGE_KEYS.EXCEPTIONS); const index = excs.findIndex(e => e.id === id); if (index === -1) throw new Error('Exception not found'); excs[index] = { ...excs[index], ...data, updatedAt: new Date().toISOString() }; saveToStorage(STORAGE_KEYS.EXCEPTIONS, excs); return excs[index] }
  async resolveException(id: string, resolution: string): Promise<ExceptionRecord> { await delay(); return this.updateException(id, { status: 'resolved', resolution }) }
  async closeException(id: string): Promise<ExceptionRecord> { await delay(); return this.updateException(id, { status: 'closed' }) }
  async batchUpdateExceptionStatus(ids: string[], status: ExceptionRecord['status']): Promise<void> { await delay(300); const excs = getFromStorage<ExceptionRecord>(STORAGE_KEYS.EXCEPTIONS); saveToStorage(STORAGE_KEYS.EXCEPTIONS, excs.map(e => ids.includes(e.id) ? { ...e, status, updatedAt: new Date().toISOString() } : e)) }
  async getRenewals(_filters?: Record<string, unknown>): Promise<RenewalApplication[]> { await delay(); return getFromStorage<RenewalApplication>(STORAGE_KEYS.RENEWALS) }
  async createRenewal(data: Omit<RenewalApplication, 'id' | 'createdAt' | 'updatedAt'>): Promise<RenewalApplication> { await delay(); const newRenewal: RenewalApplication = { ...data, id: generateId('renew'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; const renewals = getFromStorage<RenewalApplication>(STORAGE_KEYS.RENEWALS); renewals.push(newRenewal); saveToStorage(STORAGE_KEYS.RENEWALS, renewals); return newRenewal }
  async approveRenewal(id: string, comment?: string): Promise<RenewalApplication> { await delay(); const renewals = getFromStorage<RenewalApplication>(STORAGE_KEYS.RENEWALS); const index = renewals.findIndex(r => r.id === id); if (index === -1) throw new Error('Renewal not found'); renewals[index] = { ...renewals[index], status: 'approved', reviewComment: comment, reviewedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; saveToStorage(STORAGE_KEYS.RENEWALS, renewals); return renewals[index] }
  async rejectRenewal(id: string, reason: string): Promise<RenewalApplication> { await delay(); const renewals = getFromStorage<RenewalApplication>(STORAGE_KEYS.RENEWALS); const index = renewals.findIndex(r => r.id === id); if (index === -1) throw new Error('Renewal not found'); renewals[index] = { ...renewals[index], status: 'rejected', reason, reviewedAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; saveToStorage(STORAGE_KEYS.RENEWALS, renewals); return renewals[index] }
  async batchApproveRenewals(ids: string[]): Promise<void> { await delay(300); const renewals = getFromStorage<RenewalApplication>(STORAGE_KEYS.RENEWALS); saveToStorage(STORAGE_KEYS.RENEWALS, renewals.map(r => ids.includes(r.id) ? { ...r, status: 'approved' as const, reviewedAt: new Date().toISOString(), updatedAt: new Date().toISOString() } : r)) }
  async batchRejectRenewals(ids: string[], reason: string): Promise<void> { await delay(300); const renewals = getFromStorage<RenewalApplication>(STORAGE_KEYS.RENEWALS); saveToStorage(STORAGE_KEYS.RENEWALS, renewals.map(r => ids.includes(r.id) ? { ...r, status: 'rejected' as const, reason, reviewedAt: new Date().toISOString(), updatedAt: new Date().toISOString() } : r)) }
  async updateRenewal(id: string, data: Partial<RenewalApplication>): Promise<RenewalApplication> { await delay(); const renewals = getFromStorage<RenewalApplication>(STORAGE_KEYS.RENEWALS); const index = renewals.findIndex(r => r.id === id); if (index === -1) throw new Error('Renewal not found'); renewals[index] = { ...renewals[index], ...data, updatedAt: new Date().toISOString() }; saveToStorage(STORAGE_KEYS.RENEWALS, renewals); return renewals[index] }
  async getAbnormalCalls(_filters?: Record<string, unknown>): Promise<AbnormalCall[]> { await delay(); return getFromStorage<AbnormalCall>(STORAGE_KEYS.ABNORMAL_CALLS) }
  async createAbnormalCall(data: Omit<AbnormalCall, 'id' | 'createdAt' | 'updatedAt'>): Promise<AbnormalCall> { await delay(); const newCall: AbnormalCall = { ...data, id: generateId('abn'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; const calls = getFromStorage<AbnormalCall>(STORAGE_KEYS.ABNORMAL_CALLS); calls.push(newCall); saveToStorage(STORAGE_KEYS.ABNORMAL_CALLS, calls); return newCall }
  async updateAbnormalCall(id: string, data: Partial<AbnormalCall>): Promise<AbnormalCall> { await delay(); const calls = getFromStorage<AbnormalCall>(STORAGE_KEYS.ABNORMAL_CALLS); const index = calls.findIndex(c => c.id === id); if (index === -1) throw new Error('Abnormal call not found'); calls[index] = { ...calls[index], ...data, updatedAt: new Date().toISOString() }; saveToStorage(STORAGE_KEYS.ABNORMAL_CALLS, calls); return calls[index] }
  async resolveAbnormalCall(id: string): Promise<AbnormalCall> { await delay(); return this.updateAbnormalCall(id, { status: 'resolved', resolvedAt: new Date().toISOString() }) }
  async restrictAbnormalCall(id: string): Promise<AbnormalCall> { await delay(); return this.updateAbnormalCall(id, { status: 'closed' }) }
  async mergeAbnormalCallsToRiskGroup(_ids: string[], _reason: string): Promise<string> { await delay(); return `RG-${Date.now()}` }
  async getDeveloperNotes(_filters?: Record<string, unknown>): Promise<DeveloperNote[]> { await delay(); return getFromStorage<DeveloperNote>(STORAGE_KEYS.DEVELOPER_NOTES) }
  async createDeveloperNote(data: Omit<DeveloperNote, 'id' | 'createdAt'>): Promise<DeveloperNote> { await delay(); const newNote: DeveloperNote = { ...data, id: generateId('note'), createdAt: new Date().toISOString() }; const notes = getFromStorage<DeveloperNote>(STORAGE_KEYS.DEVELOPER_NOTES); notes.unshift(newNote); saveToStorage(STORAGE_KEYS.DEVELOPER_NOTES, notes); return newNote }
  async exportNotes(_ids: string[]): Promise<string> { await delay(); return JSON.stringify(getFromStorage<DeveloperNote>(STORAGE_KEYS.DEVELOPER_NOTES)) }
  async getRuleConfigs(_filters?: Record<string, unknown>): Promise<RuleConfig[]> { await delay(); return getFromStorage<RuleConfig>(STORAGE_KEYS.RULE_CONFIGS) }
  async createRuleConfig(data: Omit<RuleConfig, 'id' | 'createdAt' | 'updatedAt'>): Promise<RuleConfig> { await delay(); const newConfig: RuleConfig = { ...data, id: generateId('rule'), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }; const configs = getFromStorage<RuleConfig>(STORAGE_KEYS.RULE_CONFIGS); configs.push(newConfig); saveToStorage(STORAGE_KEYS.RULE_CONFIGS, configs); return newConfig }
  async updateRuleConfig(id: string, data: Partial<RuleConfig>): Promise<RuleConfig> { await delay(); const configs = getFromStorage<RuleConfig>(STORAGE_KEYS.RULE_CONFIGS); const index = configs.findIndex(c => c.id === id); if (index === -1) throw new Error('Rule config not found'); configs[index] = { ...configs[index], ...data, updatedAt: new Date().toISOString() }; saveToStorage(STORAGE_KEYS.RULE_CONFIGS, configs); return configs[index] }
  async activateRuleConfig(id: string): Promise<RuleConfig> { await delay(); return this.updateRuleConfig(id, { status: 'active' }) }
  async archiveRuleConfig(id: string): Promise<RuleConfig> { await delay(); return this.updateRuleConfig(id, { status: 'archived' }) }
  async importRules(data: unknown[], _batchNumber: string, _source: string): Promise<{ successCount: number; errorCount: number; previews: ImportPreview[] }> { await delay(); const previews: ImportPreview[] = (data as Record<string, unknown>[]).map((item, idx) => ({ rowNumber: idx + 1, data: item, status: (Math.random() > 0.2 ? 'success' : 'failed') as ImportStatus, errors: Math.random() > 0.5 ? [] : [{ field: 'credentialId', message: '缺少必填字段' }], warnings: [] as string[] })); return { successCount: previews.filter(p => p.status === 'success').length, errorCount: previews.filter(p => p.status === 'failed').length, previews } }
  async commitRuleImport(): Promise<{ successCount: number }> { await delay(500); return { successCount: 10 } }
  async getCalculationConfig(): Promise<CalculationConfig> { await delay(); const config = localStorage.getItem('calc_config'); return config ? JSON.parse(config) : defaultCalculationConfig }
  async saveCalculationConfig(config: CalculationConfig): Promise<void> { await delay(); localStorage.setItem('calc_config', JSON.stringify(config)) }
}

export const mockService = new MockService()
