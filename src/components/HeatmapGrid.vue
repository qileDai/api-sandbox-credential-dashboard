<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  data: Array<{
    x: string
    y: string
    value: number
  }>
  xLabels?: string[]
  yLabels?: string[]
  minValue?: number
  maxValue?: number
  cellSize?: number
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  minValue: 0,
  maxValue: 100,
  cellSize: 40,
  title: '热力图'
})

const colorScale = [
  { threshold: 0, color: '#f0f0f0' },
  { threshold: 20, color: '#bae7ff' },
  { threshold: 40, color: '#69c0ff' },
  { threshold: 60, color: '#1890ff' },
  { threshold: 80, color: '#096dd9' },
  { threshold: 100, color: '#003a8c' }
]

function getColor(value: number): string {
  const normalized = ((value - props.minValue) / (props.maxValue - props.minValue)) * 100
  for (const stop of colorScale) {
    if (normalized <= stop.threshold) {
      return stop.color
    }
  }
  return colorScale[colorScale.length - 1].color
}

const gridCells = computed(() => {
  const xLabels = props.xLabels || [...new Set(props.data.map(d => d.x))]
  const yLabels = props.yLabels || [...new Set(props.data.map(d => d.y))]

  const cells: Array<{
    x: string
    y: string
    value: number
    color: string
    xIndex: number
    yIndex: number
  }> = []

  yLabels.forEach((y, yIndex) => {
    xLabels.forEach((x, xIndex) => {
      const item = props.data.find(d => d.x === x && d.y === y)
      const value = item?.value || 0
      cells.push({
        x,
        y,
        value,
        color: getColor(value),
        xIndex,
        yIndex
      })
    })
  })

  return { cells, xLabels, yLabels }
})

function formatValue(value: number): string {
  return value.toFixed(1)
}
</script>

<template>
  <div class="heatmap-grid">
    <div class="heatmap-header">
      <h4 class="heatmap-title">{{ title }}</h4>
      <div class="color-legend">
        <span class="legend-label">{{ minValue }}</span>
        <div class="legend-scale">
          <div
            v-for="(stop, index) in colorScale"
            :key="index"
            class="legend-color"
            :style="{ backgroundColor: stop.color }"
          ></div>
        </div>
        <span class="legend-label">{{ maxValue }}</span>
      </div>
    </div>

    <div class="heatmap-container">
      <div class="y-axis">
        <span
          v-for="label in gridCells.yLabels"
          :key="label"
          class="axis-label"
          :style="{ height: `${cellSize}px`, lineHeight: `${cellSize}px` }"
        >
          {{ label }}
        </span>
      </div>

      <div class="heatmap-grid-wrapper">
        <div
          class="heatmap-grid-inner"
          :style="{
            gridTemplateColumns: `repeat(${gridCells.xLabels.length}, ${cellSize}px)`,
            gridTemplateRows: `repeat(${gridCells.yLabels.length}, ${cellSize}px)`
          }"
        >
          <div
            v-for="cell in gridCells.cells"
            :key="`${cell.x}-${cell.y}`"
            class="heatmap-cell"
            :style="{
              backgroundColor: cell.color,
              width: `${cellSize}px`,
              height: `${cellSize}px`
            }"
            :title="`${cell.x} × ${cell.y}: ${cell.value}`"
          >
            <span v-if="cell.value > 0" class="cell-value">
              {{ formatValue(cell.value) }}
            </span>
          </div>
        </div>

        <div class="x-axis">
          <span
            v-for="label in gridCells.xLabels"
            :key="label"
            class="axis-label"
            :style="{ width: `${cellSize}px` }"
          >
            {{ label }}
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.heatmap-grid {
  background: white;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.heatmap-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.heatmap-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.color-legend {
  display: flex;
  align-items: center;
  gap: 8px;
}

.legend-label {
  font-size: 11px;
  color: #8c8c8c;
}

.legend-scale {
  display: flex;
  height: 12px;
  border-radius: 2px;
  overflow: hidden;
}

.legend-color {
  width: 20px;
  height: 100%;
}

.heatmap-container {
  display: flex;
  gap: 8px;
}

.y-axis {
  display: flex;
  flex-direction: column;
  padding-top: 0;
}

.axis-label {
  font-size: 11px;
  color: #595959;
  text-align: right;
  padding-right: 8px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.heatmap-grid-wrapper {
  display: flex;
  flex-direction: column;
}

.heatmap-grid-inner {
  display: grid;
  gap: 2px;
}

.heatmap-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.15s, box-shadow 0.15s;
  position: relative;
}

.heatmap-cell:hover {
  transform: scale(1.1);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  z-index: 1;
}

.cell-value {
  font-size: 10px;
  font-weight: 500;
  color: #262626;
  text-shadow: 0 1px 0 rgba(255, 255, 255, 0.5);
}

.x-axis {
  display: flex;
  gap: 2px;
  margin-top: 4px;
}

.x-axis .axis-label {
  text-align: center;
  writing-mode: horizontal-tb;
}
</style>
