<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { NLayout, NLayoutSider, NLayoutHeader, NLayoutContent, NMenu, NButton, NBadge, NSpace, NText, NSpin } from 'naive-ui'
import type { MenuOption } from 'naive-ui'
import { useRouter, useRoute } from 'vue-router'
import { useUiStore } from '@/stores/uiStore'
import { useSandboxAppStore } from '@/stores/sandboxAppStore'
import CommandPalette from '@/components/CommandPalette.vue'
import ShortcutHelp from '@/components/ShortcutHelp.vue'
import MetricCard from '@/components/MetricCard.vue'

const router = useRouter()
const route = useRoute()
const uiStore = useUiStore()
const appStore = useSandboxAppStore()

const loading = ref(true)
const currentView = ref('dashboard')

const menuOptions: MenuOption[] = [
  { label: '沙箱应用总览', key: 'dashboard' },
  { label: '发放测试凭证工作区', key: 'credential-workspace' },
  { label: '测试凭证与调用样例明细维护', key: 'credential-maintenance' },
  { label: '复核续期理由复核面板', key: 'renewal-review' },
  { label: '凭证长期未用异常分诊队列', key: 'exception-triage' },
  { label: '凭证使用率指标分析', key: 'usage-metrics' },
  { label: '限制异常调用历史与证据时间线', key: 'abnormal-history' },
  { label: '开发者备注归档和导入导出', key: 'developer-notes' },
  { label: '规则配置', key: 'rule-config' }
]

const commandItems = computed(() => [
  { id: 'nav-dashboard', title: '前往总览', category: '导航', shortcut: ['G D'], action: () => router.push('/'), icon: '📊' },
  { id: 'nav-credential', title: '前往凭证工作区', category: '导航', shortcut: ['G C'], action: () => router.push('/credential-workspace'), icon: '🔑' },
  { id: 'nav-renewal', title: '前往续期复核', category: '导航', action: () => router.push('/renewal-review'), icon: '📋' },
  { id: 'nav-exception', title: '前往异常分诊', category: '导航', action: () => router.push('/exception-triage'), icon: '🚨' },
  { id: 'action-refresh', title: '刷新数据', category: '操作', shortcut: ['R'], action: () => appStore.fetchApps(), icon: '🔄' },
  { id: 'action-export', title: '导出数据', category: '操作', action: () => handleExport(), icon: '📤' },
  { id: 'help-shortcuts', title: '快捷键帮助', category: '帮助', shortcut: ['?'], action: () => uiStore.shortcutHelpVisible = true, icon: '❓' }
])

const metrics = computed(() => [
  { title: '沙箱应用总数', value: appStore.apps.length, icon: '📦', color: '#1890ff' },
  { title: '活跃应用', value: appStore.apps.filter(a => a.status === 'active').length, icon: '✓', color: '#52c41a' },
  { title: '待审核应用', value: appStore.apps.filter(a => a.status === 'inactive').length, icon: '⏳', color: '#faad14' },
  { title: '已归档应用', value: appStore.apps.filter(a => a.status === 'archived').length, icon: '📁', color: '#8c8c8c' }
])

onMounted(async () => {
  try {
    await appStore.fetchApps()
  } finally {
    loading.value = false
  }
})

function handleMenuUpdate(key: string) {
  currentView.value = key
  router.push(`/${key}`)
}

function handleExport() {
  uiStore.addNotification({
    type: 'success',
    message: '数据导出功能已触发'
  })
}
</script>

<template>
  <NLayout has-sider class="app-layout">
    <NLayoutSider
      :width="240"
      :collapsed="uiStore.sidebarCollapsed"
      collapse-mode="width"
      :collapsed-width="64"
      show-trigger="bar"
      bordered
      @update:collapsed="uiStore.toggleSidebar()"
    >
      <div class="sider-header">
        <span v-if="!uiStore.sidebarCollapsed" class="logo-text">API Sandbox</span>
        <span v-else class="logo-icon">AS</span>
      </div>

      <NMenu
        :collapsed="uiStore.sidebarCollapsed"
        :collapsed-width="64"
        :collapsed-icon-size="22"
        :options="menuOptions"
        :value="route.name as string"
        @update:value="handleMenuUpdate"
      />
    </NLayoutSider>

    <NLayout>
      <NLayoutHeader bordered class="app-header">
        <div class="header-left">
          <NText strong>{{ menuOptions.find(m => m.key === route.name)?.label }}</NText>
        </div>

        <div class="header-right">
          <NSpace>
            <NButton text @click="uiStore.toggleCommandPalette()">
              ⌘K
            </NButton>
            <NBadge :value="uiStore.notifications.filter(n => !n.read).length" :max="9">
              <NButton text>🔔</NButton>
            </NBadge>
            <NButton text @click="uiStore.shortcutHelpVisible = true">
              ?
            </NButton>
          </NSpace>
        </div>
      </NLayoutHeader>

      <NLayoutContent class="app-content">
        <NSpin v-if="loading" />
        <div v-else class="content-wrapper">
          <div class="metrics-grid">
            <MetricCard
              v-for="metric in metrics"
              :key="metric.title"
              :title="metric.title"
              :value="metric.value"
              :icon="metric.icon"
              :color="metric.color"
            />
          </div>

          <router-view />
        </div>
      </NLayoutContent>
    </NLayout>
  </NLayout>

  <CommandPalette
    v-model:visible="uiStore.commandPaletteVisible"
    :commands="commandItems"
    placeholder="输入命令或搜索..."
  />

  <ShortcutHelp v-model:visible="uiStore.shortcutHelpVisible" />
</template>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body, #app {
  height: 100%;
  width: 100%;
  overflow: hidden;
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.app-layout {
  height: 100vh;
}

.sider-header {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid #f0f0f0;
  background: #001529;
  color: white;
}

.logo-text {
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 0.5px;
}

.logo-icon {
  font-size: 14px;
  font-weight: 700;
}

.menu-label {
  font-size: 14px;
}

.app-header {
  height: 56px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  background: white;
}

.header-left {
  display: flex;
  align-items: center;
}

.header-right {
  display: flex;
  align-items: center;
}

.app-content {
  padding: 24px;
  background: #f5f5f5;
  overflow-y: auto;
}

.content-wrapper {
  max-width: 1600px;
  margin: 0 auto;
}

.metrics-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}
</style>
