<template>
  <view class="page">
    <view class="hero-card">
      <text class="title">深蹲识别 PoC</text>
      <text class="subtitle">
        第一版先在 H5 验证：上传一段深蹲视频，提取人体关键点，输出动作问题和改进建议。
      </text>
    </view>

    <view class="notice-card">
      <text class="notice-title">当前说明</text>
      <text class="notice-text">1. 当前 PoC 仅支持 H5 浏览器环境</text>
      <text class="notice-text">2. 建议侧面机位、全身入镜、15-30 秒视频</text>
      <text class="notice-text">3. 当前只分析深蹲，不做实时摄像头识别</text>
    </view>

    <view class="upload-card">
      <view v-if="!videoPath" class="empty">
        <text class="emoji">🏋️</text>
        <text class="empty-title">选择一段深蹲视频</text>
        <text class="empty-subtitle">我们会先做姿态识别，再给出基础动作反馈。</text>
      </view>
      <view v-else class="preview">
        <video :src="videoPath" class="video" controls />
      </view>

      <view class="btn-row">
        <button class="ghost-btn" @click="chooseVideo">选择视频</button>
        <button class="primary-btn" :disabled="!videoPath || analyzing || !isH5" @click="runAnalysis">
          {{ analyzing ? '分析中...' : '开始深蹲识别' }}
        </button>
      </view>
    </view>

    <view v-if="analyzing" class="progress-card">
      <text class="progress-title">正在做姿态识别</text>
      <view class="progress-bar">
        <view class="progress-inner" :style="{ width: `${Math.round(progress * 100)}%` }"></view>
      </view>
      <text class="progress-text">{{ Math.round(progress * 100) }}%</text>
    </view>

    <view v-if="result" class="result-card">
      <view class="result-top">
        <text class="score">{{ result.score }}</text>
        <view class="score-side">
          <text class="score-label">完成度</text>
          <text class="score-summary">{{ result.summary }}</text>
        </view>
      </view>
      <view class="metric-row">
        <text class="metric">次数 {{ result.reps }}</text>
        <text class="metric">最小膝角 {{ result.metrics.minKneeAngle }}°</text>
        <text class="metric">前倾 {{ result.metrics.maxTorso }}°</text>
      </view>
      <view class="issue-card" v-for="(issue, index) in result.issues" :key="index">
        <text class="issue-title">{{ issue.title }}</text>
        <text class="issue-detail">{{ issue.detail }}</text>
        <text class="issue-fix">建议：{{ issue.fix }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { analyzePoseFromVideo, isPoseEngineSupported } from '@/utils/fitness/poseEngine'
import { analyzeSquatFromPoseFrames } from '@/utils/fitness/squatAnalyzer'

const videoPath = ref('')
const progress = ref(0)
const analyzing = ref(false)
const result = ref(null)
const isH5 = isPoseEngineSupported()

const chooseVideo = () => {
  uni.chooseVideo({
    sourceType: ['album', 'camera'],
    maxDuration: 45,
    compressed: false,
    success: (res) => {
      videoPath.value = res.tempFilePath
      result.value = null
    }
  })
}

const runAnalysis = async () => {
  if (!videoPath.value || !isH5) return
  analyzing.value = true
  progress.value = 0

  try {
    const samples = await analyzePoseFromVideo(videoPath.value, (value) => {
      progress.value = value
    })
    result.value = analyzeSquatFromPoseFrames(samples)
  } catch (error) {
    uni.showModal({
      title: '识别失败',
      content: error.message || '深蹲识别暂时失败，请换一段更清晰的视频重试。',
      showCancel: false
    })
  } finally {
    analyzing.value = false
  }
}
</script>

<style scoped>
.page{ min-height:100vh; background:#f5f7fa; padding:28rpx; }
.hero-card,.notice-card,.upload-card,.progress-card,.result-card{ background:#fff; border-radius:28rpx; padding:28rpx; box-shadow:0 12rpx 28rpx rgba(15,23,42,0.06); margin-bottom:22rpx; }
.title{ display:block; font-size:40rpx; font-weight:700; color:#17212b; }
.subtitle{ display:block; margin-top:12rpx; font-size:26rpx; line-height:1.7; color:#667085; }
.notice-title,.progress-title{ display:block; font-size:28rpx; font-weight:700; color:#17212b; margin-bottom:14rpx; }
.notice-text{ display:block; font-size:24rpx; line-height:1.7; color:#475467; margin-bottom:6rpx; }
.empty{ min-height:260rpx; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; }
.emoji{ font-size:68rpx; }
.empty-title{ display:block; margin-top:10rpx; font-size:32rpx; font-weight:700; color:#17212b; }
.empty-subtitle{ display:block; margin-top:10rpx; font-size:24rpx; line-height:1.6; color:#667085; }
.preview .video{ width:100%; height:360rpx; background:#000; border-radius:20rpx; }
.btn-row{ display:flex; gap:18rpx; margin-top:22rpx; }
.ghost-btn,.primary-btn{ flex:1; border-radius:999rpx; font-size:28rpx; }
.ghost-btn{ background:#eef2f6; color:#17212b; }
.primary-btn{ background:linear-gradient(135deg,#ff6b2c,#ff8a4c); color:#fff; }
.progress-bar{ width:100%; height:16rpx; border-radius:999rpx; background:#edf2f7; overflow:hidden; margin-top:12rpx; }
.progress-inner{ height:100%; background:linear-gradient(135deg,#ff6b2c,#ff8a4c); border-radius:999rpx; }
.progress-text{ display:block; margin-top:10rpx; font-size:24rpx; color:#667085; }
.result-top{ display:flex; gap:22rpx; align-items:center; }
.score{ font-size:88rpx; line-height:1; font-weight:800; color:#ff6b2c; }
.score-side{ flex:1; }
.score-label{ display:block; font-size:24rpx; color:#667085; }
.score-summary{ display:block; margin-top:10rpx; font-size:25rpx; line-height:1.7; color:#17212b; }
.metric-row{ display:flex; gap:12rpx; flex-wrap:wrap; margin-top:22rpx; }
.metric{ background:#fff2eb; color:#9a3412; padding:10rpx 16rpx; border-radius:999rpx; font-size:22rpx; }
.issue-card{ background:#f8fafc; border-radius:20rpx; padding:22rpx; margin-top:18rpx; }
.issue-title{ display:block; font-size:28rpx; font-weight:700; color:#17212b; }
.issue-detail{ display:block; margin-top:10rpx; font-size:24rpx; line-height:1.7; color:#475467; }
.issue-fix{ display:block; margin-top:12rpx; font-size:24rpx; line-height:1.7; color:#c2410c; }
</style>
