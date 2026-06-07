import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'dashboard',
      component: () => import('@/views/DashboardView.vue'),
      meta: { title: '沙箱应用总览', icon: '📊' }
    },
    {
      path: '/credential-workspace',
      name: 'credential-workspace',
      component: () => import('@/views/CredentialWorkspaceView.vue'),
      meta: { title: '发放测试凭证工作区', icon: '🔑' }
    },
    {
      path: '/credential-maintenance',
      name: 'credential-maintenance',
      component: () => import('@/views/CredentialMaintenanceView.vue'),
      meta: { title: '测试凭证与调用样例明细维护', icon: '⚙️' }
    },
    {
      path: '/renewal-review',
      name: 'renewal-review',
      component: () => import('@/views/RenewalReviewView.vue'),
      meta: { title: '复核续期理由复核面板', icon: '📋' }
    },
    {
      path: '/exception-triage',
      name: 'exception-triage',
      component: () => import('@/views/ExceptionTriageView.vue'),
      meta: { title: '凭证长期未用异常分诊队列', icon: '🚨' }
    },
    {
      path: '/usage-metrics',
      name: 'usage-metrics',
      component: () => import('@/views/UsageMetricsView.vue'),
      meta: { title: '凭证使用率指标分析', icon: '📈' }
    },
    {
      path: '/abnormal-history',
      name: 'abnormal-history',
      component: () => import('@/views/AbnormalHistoryView.vue'),
      meta: { title: '限制异常调用历史与证据时间线', icon: '🔍' }
    },
    {
      path: '/developer-notes',
      name: 'developer-notes',
      component: () => import('@/views/DeveloperNotesView.vue'),
      meta: { title: '开发者备注归档和导入导出', icon: '📁' }
    },
    {
      path: '/rule-config',
      name: 'rule-config',
      component: () => import('@/views/RuleConfigView.vue'),
      meta: { title: '规则配置', icon: '🎛️' }
    }
  ]
})

router.beforeEach((to, _from, next) => {
  document.title = `${to.meta.title || '沙箱凭证审计'} - API Sandbox`
  next()
})

export default router
