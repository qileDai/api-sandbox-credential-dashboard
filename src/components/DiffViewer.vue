<script setup lang="ts">
import { computed } from 'vue'

interface Props {
  oldValue: string | Record<string, unknown>
  newValue: string | Record<string, unknown>
  mode?: 'split' | 'unified'
  title?: string
}

const props = withDefaults(defineProps<Props>(), {
  mode: 'unified',
  title: '变更对比'
})

interface DiffLine {
  type: 'added' | 'removed' | 'unchanged'
  content: string
  lineNumber?: number
}

const diffLines = computed<DiffLine[]>(() => {
  const oldStr = typeof props.oldValue === 'string' ? props.oldValue : JSON.stringify(props.oldValue, null, 2)
  const newStr = typeof props.newValue === 'string' ? props.newValue : JSON.stringify(props.newValue, null, 2)

  const oldLines = oldStr.split('\n')
  const newLines = newStr.split('\n')
  const result: DiffLine[] = []

  let oldIdx = 0
  let newIdx = 0

  const lcs = computeLCS(oldLines, newLines)

  while (oldIdx < oldLines.length || newIdx < newLines.length) {
    if (oldIdx < oldLines.length && newIdx < newLines.length && oldLines[oldIdx] === newLines[newIdx]) {
      result.push({ type: 'unchanged', content: oldLines[oldIdx], lineNumber: oldIdx + 1 })
      oldIdx++
      newIdx++
    } else if (newIdx < newLines.length && (oldIdx >= oldLines.length || lcs.has(`${oldIdx}-${newIdx}`))) {
      result.push({ type: 'added', content: newLines[newIdx], lineNumber: newIdx + 1 })
      newIdx++
    } else if (oldIdx < oldLines.length) {
      result.push({ type: 'removed', content: oldLines[oldIdx], lineNumber: oldIdx + 1 })
      oldIdx++
    } else {
      result.push({ type: 'added', content: newLines[newIdx], lineNumber: newIdx + 1 })
      newIdx++
    }
  }

  return result
})

function computeLCS(oldLines: string[], newLines: string[]): Set<string> {
  const m = oldLines.length
  const n = newLines.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0))
  const lcsSet = new Set<string>()

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (oldLines[i - 1] === newLines[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1] + 1
      } else {
        dp[i][j] = Math.max(dp[i - 1][j], dp[i][j - 1])
      }
    }
  }

  let i = m, j = n
  while (i > 0 && j > 0) {
    if (oldLines[i - 1] === newLines[j - 1]) {
      lcsSet.add(`${i - 1}-${j - 1}`)
      i--
      j--
    } else if (dp[i - 1][j] > dp[i][j - 1]) {
      i--
    } else {
      j--
    }
  }

  return lcsSet
}

const addedCount = computed(() => diffLines.value.filter(l => l.type === 'added').length)
const removedCount = computed(() => diffLines.value.filter(l => l.type === 'removed').length)
</script>

<template>
  <div class="diff-viewer">
    <div class="diff-header">
      <h4 class="diff-title">{{ title }}</h4>
      <div class="diff-stats">
        <span class="stat added">+{{ addedCount }}</span>
        <span class="stat removed">-{{ removedCount }}</span>
      </div>
    </div>

    <div v-if="mode === 'unified'" class="diff-content unified">
      <div
        v-for="(line, index) in diffLines"
        :key="index"
        class="diff-line"
        :class="line.type"
      >
        <span class="line-prefix">
          {{ line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' ' }}
        </span>
        <span class="line-number">{{ line.lineNumber }}</span>
        <span class="line-content">{{ line.content }}</span>
      </div>
    </div>

    <div v-else class="diff-content split">
      <div class="split-pane old">
        <div class="pane-header">旧值</div>
        <div
          v-for="(line, index) in diffLines.filter(l => l.type !== 'added')"
          :key="'old-' + index"
          class="diff-line"
          :class="line.type"
        >
          <span class="line-number">{{ line.lineNumber }}</span>
          <span class="line-content">{{ line.content }}</span>
        </div>
      </div>
      <div class="split-pane new">
        <div class="pane-header">新值</div>
        <div
          v-for="(line, index) in diffLines.filter(l => l.type !== 'removed')"
          :key="'new-' + index"
          class="diff-line"
          :class="line.type"
        >
          <span class="line-number">{{ line.lineNumber }}</span>
          <span class="line-content">{{ line.content }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.diff-viewer {
  background: white;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
}

.diff-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: #fafafa;
  border-bottom: 1px solid #f0f0f0;
}

.diff-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
}

.diff-stats {
  display: flex;
  gap: 8px;
}

.stat {
  font-size: 12px;
  font-weight: 600;
  padding: 2px 8px;
  border-radius: 4px;
}

.stat.added {
  background: #f6ffed;
  color: #52c41a;
}

.stat.removed {
  background: #fff1f0;
  color: #ff4d4f;
}

.diff-content {
  max-height: 400px;
  overflow: auto;
  font-family: 'Monaco', 'Menlo', monospace;
  font-size: 13px;
}

.diff-content.unified {
  padding: 8px 0;
}

.diff-line {
  display: flex;
  padding: 2px 16px;
  line-height: 1.6;
}

.diff-line.added {
  background: #f6ffed;
}

.diff-line.removed {
  background: #fff1f0;
}

.line-prefix {
  width: 20px;
  flex-shrink: 0;
  font-weight: bold;
}

.diff-line.added .line-prefix {
  color: #52c41a;
}

.diff-line.removed .line-prefix {
  color: #ff4d4f;
}

.line-number {
  width: 40px;
  flex-shrink: 0;
  color: #8c8c8c;
  text-align: right;
  padding-right: 12px;
  user-select: none;
}

.line-content {
  flex: 1;
  white-space: pre-wrap;
  word-break: break-all;
}

.diff-content.split {
  display: flex;
}

.split-pane {
  flex: 1;
  overflow: hidden;
}

.split-pane.old {
  border-right: 1px solid #f0f0f0;
}

.pane-header {
  padding: 8px 16px;
  background: #f5f5f5;
  font-weight: 600;
  font-size: 12px;
  color: #8c8c8c;
  position: sticky;
  top: 0;
}
</style>
