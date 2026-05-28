<template>
  <view class="container">
    <view class="header">
      <text class="title">高级功能</text>
      <text class="subtitle">视频切段 & 数据导出</text>
    </view>

    <view class="features-section">
      <view class="feature-card agent-card">
        <text class="feature-title">🤖 AI Bug 分析助手</text>
        <text class="feature-desc">第一个轻量 Agent 项目：输入 bug 信息，输出原因排序、验证步骤与修复建议</text>
        <button @click="goToBugAgent" class="agent-btn">
          进入体验
        </button>
      </view>

      <view class="feature-card planner-card">
        <text class="feature-title">个人日程管理</text>
        <text class="feature-desc">黑白简洁版：今日时间块、收件箱、状态判断、运动 / 学习 / 宠物 / 安静恢复</text>
        <button @click="goToSchedulePlanner" class="planner-btn">
          打开初版
        </button>
      </view>

      <template v-if="results.length > 0">

      <!-- 切段预览 -->
      <view class="feature-card">
        <text class="feature-title">📹 视频切段</text>
        <text class="feature-desc">根据击球点自动生成切段</text>
        
        <view class="segments-list">
          <view 
            v-for="(seg, idx) in segments" 
            :key="idx"
            class="segment-item"
          >
            <view class="segment-info">
              <text class="segment-num">{{ idx + 1 }}</text>
              <view class="segment-details">
                <text class="segment-time">{{ formatTime(seg.startTime) }} - {{ formatTime(seg.endTime) }}</text>
                <text class="segment-action">{{ seg.action }}</text>
              </view>
            </view>
            <text class="segment-duration">{{ seg.duration.toFixed(1) }}s</text>
          </view>
        </view>

        <button @click="exportFFmpegCommands" class="export-ffmpeg-btn">
          导出 FFmpeg 命令
        </button>
      </view>

      <!-- 数据导出 -->
      <view class="feature-card">
        <text class="feature-title">📊 数据导出</text>
        <text class="feature-desc">多种格式导出分析结果</text>

        <view class="export-buttons">
          <button @click="exportAsCSV" class="export-btn csv">
            <text class="icon">📋</text>
            <text>导出 CSV</text>
          </button>
          <button @click="exportAsJSON" class="export-btn json">
            <text class="icon">📄</text>
            <text>导出 JSON</text>
          </button>
          <button @click="exportAsText" class="export-btn text">
            <text class="icon">📝</text>
            <text>导出文本</text>
          </button>
        </view>
      </view>

      <!-- 统计信息 -->
      <view class="feature-card">
        <text class="feature-title">📈 统计信息</text>
        <text class="feature-desc">分析结果统计</text>

        <view class="stats-grid">
          <view class="stat-item">
            <text class="stat-label">总击球数</text>
            <text class="stat-value">{{ results.length }}</text>
          </view>
          <view class="stat-item">
            <text class="stat-label">平均置信度</text>
            <text class="stat-value">{{ avgConfidence }}%</text>
          </view>
          <view class="stat-item">
            <text class="stat-label">最高置信度</text>
            <text class="stat-value">{{ maxConfidence }}%</text>
          </view>
          <view class="stat-item">
            <text class="stat-label">最低置信度</text>
            <text class="stat-value">{{ minConfidence }}%</text>
          </view>
        </view>

        <view class="action-distribution">
          <text class="dist-title">击球类型分布</text>
          <view 
            v-for="(count, action) in actionCounts" 
            :key="action"
            class="dist-item"
          >
            <text class="dist-label">{{ action }}</text>
            <view class="dist-bar">
              <view 
                class="dist-fill" 
                :style="{ width: (count / results.length * 100) + '%' }"
              ></view>
            </view>
            <text class="dist-count">{{ count }}</text>
          </view>
        </view>
      </view>
      </template>

      <view v-else class="empty-state">
      <text class="empty-icon">📊</text>
      <text class="empty-text">暂无分析结果</text>
      <text class="empty-hint">请先在主页面上传视频并进行分析</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { generateSegments, exportSegmentsAsCSV, exportAsFFmpegCommands } from '@/utils/videoSegmentation'

// 模拟数据（实际应该从主页面传递）
const results = ref([
  { timestamp: 2.5, action: '正手击球', confidence: 0.95 },
  { timestamp: 5.2, action: '反手击球', confidence: 0.88 },
  { timestamp: 8.1, action: '扣杀', confidence: 0.92 },
  { timestamp: 12.3, action: '放网', confidence: 0.85 },
  { timestamp: 15.7, action: '正手击球', confidence: 0.91 }
])

const videoDuration = ref(30) // 假设视频 30 秒

// 计算切段
const segments = computed(() => {
  return generateSegments(results.value, videoDuration.value, 1)
})

// 统计信息
const avgConfidence = computed(() => {
  const avg = results.value.reduce((sum, r) => sum + r.confidence, 0) / results.value.length
  return (avg * 100).toFixed(1)
})

const maxConfidence = computed(() => {
  const max = Math.max(...results.value.map(r => r.confidence))
  return (max * 100).toFixed(1)
})

const minConfidence = computed(() => {
  const min = Math.min(...results.value.map(r => r.confidence))
  return (min * 100).toFixed(1)
})

const actionCounts = computed(() => {
  const counts = {}
  results.value.forEach(r => {
    counts[r.action] = (counts[r.action] || 0) + 1
  })
  return counts
})

// 导出函数
const exportFFmpegCommands = () => {
  const commands = exportAsFFmpegCommands(segments.value, 'input.mp4', './segments')
  copyToClipboard(commands)
  uni.showToast({
    title: '已复制 FFmpeg 命令',
    icon: 'success'
  })
}

const exportAsCSV = () => {
  const csv = exportSegmentsAsCSV(segments.value)
  copyToClipboard(csv)
  uni.showToast({
    title: '已复制 CSV 数据',
    icon: 'success'
  })
}

const exportAsJSON = () => {
  const json = JSON.stringify(results.value, null, 2)
  copyToClipboard(json)
  uni.showToast({
    title: '已复制 JSON 数据',
    icon: 'success'
  })
}

const exportAsText = () => {
  const text = results.value
    .map((r, i) => `${i + 1}. ${formatTime(r.timestamp)} - ${r.action} (${(r.confidence * 100).toFixed(1)}%)`)
    .join('\n')
  copyToClipboard(text)
  uni.showToast({
    title: '已复制文本数据',
    icon: 'success'
  })
}

const copyToClipboard = (text) => {
  uni.setClipboardData({
    data: text
  })
}

const goToBugAgent = () => {
  uni.navigateTo({
    url: '/pages/bug-agent/index'
  })
}

const goToSchedulePlanner = () => {
  uni.navigateTo({
    url: '/pages/schedule-planner/index'
  })
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 100)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 40rpx;
}

.header {
  text-align: center;
  margin-bottom: 60rpx;
  padding-top: 40rpx;
}

.title {
  display: block;
  font-size: 56rpx;
  font-weight: 800;
  color: #ffffff;
  margin-bottom: 16rpx;
}

.subtitle {
  display: block;
  font-size: 28rpx;
  color: rgba(255, 255, 255, 0.85);
}

.features-section {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.feature-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24rpx;
  padding: 32rpx;
  box-shadow: 0 8rpx 32rpx rgba(0, 0, 0, 0.1);
}

.agent-card {
  background: linear-gradient(135deg, rgba(255, 247, 237, 0.98) 0%, rgba(239, 246, 255, 0.98) 100%);
}

.planner-card {
  background: #fffef9;
  border: 2rpx solid #111;
  box-shadow: 8rpx 8rpx 0 #111;
}

.feature-title {
  display: block;
  font-size: 36rpx;
  font-weight: 700;
  color: #667eea;
  margin-bottom: 8rpx;
}

.feature-desc {
  display: block;
  font-size: 24rpx;
  color: #999;
  margin-bottom: 24rpx;
}

.agent-btn {
  background: linear-gradient(135deg, #ea580c 0%, #f97316 100%);
  color: #fff;
  border-radius: 999rpx;
  font-size: 24rpx;
  font-weight: 700;
}

.planner-btn {
  background: #111;
  color: #fff;
  border-radius: 0;
  font-size: 24rpx;
  font-weight: 700;
}

.segments-list {
  margin-bottom: 24rpx;
}

.segment-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16rpx;
  background: #f5f7fa;
  border-radius: 12rpx;
  margin-bottom: 12rpx;
}

.segment-info {
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex: 1;
}

.segment-num {
  width: 48rpx;
  height: 48rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 700;
  font-size: 24rpx;
}

.segment-details {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
}

.segment-time {
  font-size: 24rpx;
  font-weight: 600;
  color: #333;
  font-family: 'Courier New', monospace;
}

.segment-action {
  font-size: 20rpx;
  color: #666;
}

.segment-duration {
  font-size: 24rpx;
  font-weight: 600;
  color: #667eea;
}

.export-ffmpeg-btn {
  width: 100%;
  height: 80rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
  border-radius: 12rpx;
  font-size: 28rpx;
  font-weight: 600;
}

.export-buttons {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 16rpx;
  margin-bottom: 24rpx;
}

.export-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 20rpx;
  border-radius: 12rpx;
  font-size: 24rpx;
  font-weight: 600;
  transition: all 0.3s ease;
}

.export-btn.csv {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: #ffffff;
}

.export-btn.json {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: #ffffff;
}

.export-btn.text {
  background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
  color: #ffffff;
}

.export-btn .icon {
  font-size: 32rpx;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16rpx;
  margin-bottom: 32rpx;
}

.stat-item {
  background: linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%);
  padding: 20rpx;
  border-radius: 12rpx;
  text-align: center;
}

.stat-label {
  display: block;
  font-size: 24rpx;
  color: #666;
  margin-bottom: 8rpx;
}

.stat-value {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  color: #667eea;
}

.action-distribution {
  padding-top: 24rpx;
  border-top: 2rpx solid #eee;
}

.dist-title {
  display: block;
  font-size: 28rpx;
  font-weight: 600;
  color: #333;
  margin-bottom: 16rpx;
}

.dist-item {
  display: flex;
  align-items: center;
  gap: 12rpx;
  margin-bottom: 12rpx;
}

.dist-label {
  width: 100rpx;
  font-size: 24rpx;
  color: #666;
}

.dist-bar {
  flex: 1;
  height: 24rpx;
  background: #eee;
  border-radius: 12rpx;
  overflow: hidden;
}

.dist-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
  transition: width 0.3s ease;
}

.dist-count {
  width: 40rpx;
  text-align: right;
  font-size: 24rpx;
  font-weight: 600;
  color: #667eea;
}

.empty-state {
  text-align: center;
  padding: 120rpx 40rpx;
}

.empty-icon {
  display: block;
  font-size: 120rpx;
  margin-bottom: 32rpx;
}

.empty-text {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #ffffff;
  margin-bottom: 16rpx;
}

.empty-hint {
  display: block;
  font-size: 24rpx;
  color: rgba(255, 255, 255, 0.7);
}
</style>
