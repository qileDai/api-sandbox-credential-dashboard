import { createApp } from 'vue'
import { createPinia } from 'pinia'
import App from './App.vue'
import router from './router'
import { mockService } from './services/mockService'
import {
  NButton,
  NLayout,
  NLayoutSider,
  NLayoutHeader,
  NLayoutContent,
  NMenu,
  NInput,
  NSelect,
  NDataTable,
  NTag,
  NModal,
  NForm,
  NFormItem,
  NCard,
  NDrawer,
  NDrawerContent,
  NTabs,
  NTabPane,
  NDescriptions,
  NDescriptionsItem,
  NDropdown,
  NPopconfirm,
  NAlert,
  NProgress,
  NSpin,
  NEmpty,
  NScrollbar,
  NTimeline,
  NTimelineItem,
  NStep,
  NSteps,
  NBadge,
  NSpace,
  NText,
  NIcon,
  NTooltip
} from 'naive-ui'
import './styles/global.css'

async function bootstrap() {
  try {
    await mockService.initialize()
  } catch (error) {
    console.error('Failed to initialize mock service:', error)
  }

  const app = createApp(App)
  const pinia = createPinia()

  app.use(pinia)
  app.use(router)

  app.component('NButton', NButton)
  app.component('NLayout', NLayout)
  app.component('NLayoutSider', NLayoutSider)
  app.component('NLayoutHeader', NLayoutHeader)
  app.component('NLayoutContent', NLayoutContent)
  app.component('NMenu', NMenu)
  app.component('NInput', NInput)
  app.component('NSelect', NSelect)
  app.component('NDataTable', NDataTable)
  app.component('NTag', NTag)
  app.component('NModal', NModal)
  app.component('NForm', NForm)
  app.component('NFormItem', NFormItem)
  app.component('NCard', NCard)
  app.component('NDrawer', NDrawer)
  app.component('NDrawerContent', NDrawerContent)
  app.component('NTabs', NTabs)
  app.component('NTabPane', NTabPane)
  app.component('NDescriptions', NDescriptions)
  app.component('NDescriptionsItem', NDescriptionsItem)
  app.component('NDropdown', NDropdown)
  app.component('NPopconfirm', NPopconfirm)
  app.component('NAlert', NAlert)
  app.component('NProgress', NProgress)
  app.component('NSpin', NSpin)
  app.component('NEmpty', NEmpty)
  app.component('NScrollbar', NScrollbar)
  app.component('NTimeline', NTimeline)
  app.component('NTimelineItem', NTimelineItem)
  app.component('NStep', NStep)
  app.component('NSteps', NSteps)
  app.component('NBadge', NBadge)
  app.component('NSpace', NSpace)
  app.component('NText', NText)
  app.component('NIcon', NIcon)
  app.component('NTooltip', NTooltip)

  app.mount('#app')
}

bootstrap()
