<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import * as echarts from 'echarts'

interface Props {
  title: string
  type?: 'line' | 'bar' | 'pie' | 'gauge' | 'radar'
  data: Array<{
    name: string
    value: number | string
    itemStyle?: Record<string, unknown>
  }>
  height?: number
  loading?: boolean
  showLegend?: boolean
  showTooltip?: boolean
  colors?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  type: 'line',
  height: 300,
  loading: false,
  showLegend: true,
  showTooltip: true,
  colors: () => ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2']
})

const chartRef = ref<HTMLDivElement | null>(null)
let chartInstance: echarts.ECharts | null = null

const defaultColors = ['#1890ff', '#52c41a', '#faad14', '#f5222d', '#722ed1', '#13c2c2', '#eb2f96', '#fa8c16']

const chartOptions = computed(() => {
  const mergedColors = props.colors?.length ? props.colors : defaultColors

  switch (props.type) {
    case 'line':
      return {
        title: { text: props.title, left: 'center', textStyle: { fontSize: 14, fontWeight: 600 } },
        tooltip: { trigger: 'axis' },
        legend: { show: props.showLegend, bottom: 0 },
        grid: { left: '3%', right: '4%', bottom: props.showLegend ? '15%' : '3%', containLabel: true },
        xAxis: { type: 'category', data: props.data.map(d => d.name) },
        yAxis: { type: 'value' },
        color: mergedColors,
        series: [{
          type: 'line',
          data: props.data.map(d => d.value),
          smooth: true,
          areaStyle: { opacity: 0.1 }
        }]
      }

    case 'bar':
      return {
        title: { text: props.title, left: 'center', textStyle: { fontSize: 14, fontWeight: 600 } },
        tooltip: { trigger: 'axis' },
        legend: { show: props.showLegend, bottom: 0 },
        grid: { left: '3%', right: '4%', bottom: props.showLegend ? '15%' : '3%', containLabel: true },
        xAxis: { type: 'category', data: props.data.map(d => d.name) },
        yAxis: { type: 'value' },
        color: mergedColors,
        series: [{
          type: 'bar',
          data: props.data.map(d => d.value),
          barWidth: '60%'
        }]
      }

    case 'pie':
      return {
        title: { text: props.title, left: 'center', textStyle: { fontSize: 14, fontWeight: 600 } },
        tooltip: { trigger: 'item', formatter: '{b}: {c} ({d}%)' },
        legend: { show: props.showLegend, bottom: 0 },
        color: mergedColors,
        series: [{
          type: 'pie',
          radius: ['40%', '70%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
          label: { show: true, formatter: '{b}: {d}%' },
          data: props.data.map(d => ({ name: d.name, value: d.value }))
        }]
      }

    case 'gauge':
      const gaugeValue = typeof props.data[0]?.value === 'number' ? props.data[0].value : 0
      return {
        title: { text: props.title, left: 'center', textStyle: { fontSize: 14, fontWeight: 600 } },
        series: [{
          type: 'gauge',
          startAngle: 180,
          endAngle: 0,
          radius: '100%',
          center: ['50%', '75%'],
          pointer: { show: true },
          progress: { show: true, width: 18 },
          axisLine: { lineStyle: { width: 18 } },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          data: [{ value: gaugeValue, name: props.data[0]?.name || '' }],
          title: { offsetCenter: [0, '10%'], fontSize: 12 },
          detail: { valueAnimation: true, offsetCenter: [0, '-10%'], fontSize: 24, fontWeight: 'bold' }
        }]
      }

    case 'radar':
      return {
        title: { text: props.title, left: 'center', textStyle: { fontSize: 14, fontWeight: 600 } },
        legend: { show: props.showLegend, bottom: 0 },
        radar: {
          indicator: props.data.map(d => ({ name: d.name, max: typeof d.value === 'number' ? d.value * 1.2 : 100 }))
        },
        color: mergedColors,
        series: [{
          type: 'radar',
          data: [{ value: props.data.map(d => typeof d.value === 'number' ? d.value : 0), name: '指标' }]
        }]
      }

    default:
      return {}
  }
})

function initChart() {
  if (!chartRef.value) return
  chartInstance = echarts.init(chartRef.value)
  chartInstance.setOption(chartOptions.value)
}

function resizeChart() {
  chartInstance?.resize()
}

onMounted(() => {
  initChart()
  window.addEventListener('resize', resizeChart)
})

watch(() => props.data, () => {
  if (chartInstance) {
    chartInstance.setOption(chartOptions.value, true)
  }
}, { deep: true })

defineExpose({ resizeChart })
</script>

<template>
  <div class="chart-widget" :style="{ height: `${height}px` }">
    <div v-if="loading" class="chart-loading">
      <NSpin size="large" />
    </div>
    <div v-else-if="!data || data.length === 0" class="chart-empty">
      <NEmpty description="暂无数据" />
    </div>
    <div v-else ref="chartRef" class="chart-container"></div>
  </div>
</template>

<style scoped>
.chart-widget {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  position: relative;
}

.chart-container {
  width: 100%;
  height: 100%;
}

.chart-loading,
.chart-empty {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
