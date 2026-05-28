<template>
  <view class="page" v-if="action">
    <view class="hero-card">
      <text class="title">{{ action.name }}</text>
      <text class="subtitle">固定机位，完整拍下 1 组动作，AI 才能更稳定地给出反馈。</text>
      <view v-if="fromRecommendationReason" class="recommend-card">
        <text class="recommend-label">今日任务建议</text>
        <text class="recommend-text">{{ fromRecommendationReason }}</text>
      </view>
    </view>

    <view class="tips-card">
      <text class="block-title">拍摄建议</text>
      <view v-if="isRealSquatMode" class="mode-tip">
        <text class="mode-tip-title">当前会走真实深蹲识别</text>
        <text class="mode-tip-desc">H5 环境下会直接提取姿态关键点，输出更具体的深度、前倾和稳定性反馈。</text>
      </view>
      <view class="tip" v-for="(tip, index) in cameraTips" :key="index">
        <text class="tip-index">{{ index + 1 }}</text>
        <text class="tip-text">{{ tip }}</text>
      </view>
    </view>

    <view class="upload-card">
      <view v-if="!videoPath" class="empty">
        <text class="emoji">🎥</text>
        <text class="empty-title">拍一段训练视频</text>
        <text class="empty-subtitle">支持拍摄或上传已有视频，首版建议 15-30 秒</text>
      </view>

      <view v-else class="preview">
        <video :src="videoPath" class="video" controls />
        <text class="file-tip">已选择视频，可直接开始分析</text>
      </view>

      <view class="btn-row">
        <button class="ghost-btn" @click="chooseVideo">选择视频</button>
        <button class="primary-btn" :disabled="!videoPath || analyzing" @click="startAnalyze">
          {{ analyzing ? '分析中...' : '开始分析' }}
        </button>
      </view>
    </view>

    <view v-if="analyzing" class="progress-card">
      <text class="progress-title">{{ isRealSquatMode ? '正在提取深蹲关键点' : '正在生成训练反馈' }}</text>
      <view class="progress-bar">
        <view class="progress-inner" :style="{ width: `${Math.round(progress * 100)}%` }"></view>
      </view>
      <text class="progress-text">{{ Math.round(progress * 100) }}%</text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getActionById } from '@/utils/fitness/actions'
import { analyzeActionVideo } from '@/utils/fitness/mockAnalysis'
import { saveHistoryItem } from '@/utils/fitness/storage'
import { isPoseEngineSupported } from '@/utils/fitness/poseEngine'
import { updateUserStateAfterTraining } from '@/utils/fitness/userState'

const action = ref(null)
const videoPath = ref('')
const analyzing = ref(false)
const progress = ref(0)
const planId = ref('')
const taskId = ref('')
const taskType = ref('')
const fromRecommendationReason = ref('')
const cameraTips = [
  '手机尽量固定，镜头能完整拍到全身',
  '动作开始前先站定 1 秒，方便分析',
  '光线充足、背景尽量简单'
]
const isRealSquatMode = computed(() => action.value?.id === 'squat' && isPoseEngineSupported())

onLoad((options) => {
  action.value = getActionById(options?.actionId)
  planId.value = options?.planId || ''
  taskId.value = options?.taskId || ''
  taskType.value = options?.taskType || ''
  fromRecommendationReason.value = options?.reason ? decodeURIComponent(options.reason) : ''
})

const chooseVideo = () => {
  uni.chooseVideo({
    sourceType: ['album', 'camera'],
    maxDuration: 45,
    camera: 'back',
    success: (res) => {
      videoPath.value = res.tempFilePath
      progress.value = 0
    }
  })
}

const startAnalyze = async () => {
  if (!action.value || !videoPath.value) return
  analyzing.value = true
  progress.value = 0.05
  try {
    const result = await analyzeActionVideo({
      actionId: action.value.id,
      videoPath: videoPath.value,
      onProgress: (value) => {
        progress.value = value
      }
    })
    const finalResult = {
      ...result,
      planId: planId.value || result.planId || '',
      taskId: taskId.value || result.taskId || '',
      taskType: taskType.value || result.taskType || '',
      recommendationReason: fromRecommendationReason.value || result.recommendationReason || ''
    }
    progress.value = 1
    saveHistoryItem(finalResult)
    updateUserStateAfterTraining(finalResult)
    uni.navigateTo({
      url: `/pages/result/index?id=${finalResult.id}`
    })
  } catch (error) {
    uni.showModal({
      title: '分析失败',
      content: error?.message || '当前视频暂时无法完成分析，建议更换更清晰的侧面全身视频重试。',
      showCancel: false
    })
  } finally {
    analyzing.value = false
  }
}
</script>

<style scoped>
.page{ min-height:100vh; background:#f5f7fa; padding:28rpx; }
.hero-card,.tips-card,.upload-card,.progress-card{ background:#fff; border-radius:28rpx; padding:28rpx; box-shadow:0 12rpx 28rpx rgba(15,23,42,0.06); margin-bottom:22rpx; }
.title{ display:block; font-size:38rpx; font-weight:700; color:#17212b; }
.subtitle{ display:block; margin-top:12rpx; font-size:26rpx; color:#667085; line-height:1.7; }
.recommend-card{ margin-top:18rpx; background:#fff7ed; border-radius:22rpx; padding:20rpx; }
.recommend-label{ display:block; font-size:22rpx; color:#c2410c; }
.recommend-text{ display:block; margin-top:10rpx; font-size:24rpx; line-height:1.7; color:#9a3412; }
.block-title{ display:block; font-size:30rpx; font-weight:700; color:#17212b; margin-bottom:16rpx; }
.mode-tip{ margin-bottom:14rpx; background:#fff7ed; border-radius:22rpx; padding:20rpx; }
.mode-tip-title{ display:block; font-size:26rpx; font-weight:700; color:#9a3412; }
.mode-tip-desc{ display:block; margin-top:10rpx; font-size:23rpx; line-height:1.7; color:#9a3412; }
.tip{ display:flex; align-items:flex-start; gap:14rpx; padding:10rpx 0; }
.tip-index{ width:40rpx; height:40rpx; border-radius:50%; background:#fff2eb; color:#ff6b2c; text-align:center; line-height:40rpx; font-size:22rpx; font-weight:700; }
.tip-text{ flex:1; font-size:26rpx; color:#4b5563; line-height:1.6; }
.empty{ min-height:320rpx; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; }
.emoji{ font-size:72rpx; }
.empty-title{ font-size:34rpx; font-weight:700; color:#17212b; margin-top:10rpx; }
.empty-subtitle{ margin-top:12rpx; font-size:24rpx; color:#667085; line-height:1.6; }
.preview .video{ width:100%; border-radius:20rpx; height:380rpx; background:#000; }
.file-tip{ display:block; margin-top:14rpx; font-size:24rpx; color:#667085; }
.btn-row{ display:flex; gap:18rpx; margin-top:24rpx; }
.ghost-btn,.primary-btn{ flex:1; border-radius:999rpx; font-size:28rpx; }
.ghost-btn{ background:#f2f4f7; color:#17212b; }
.primary-btn{ background:linear-gradient(135deg,#ff6b2c,#ff8a4c); color:#fff; }
.progress-title{ display:block; font-size:28rpx; font-weight:700; color:#17212b; }
.progress-bar{ width:100%; height:16rpx; border-radius:999rpx; background:#edf2f7; overflow:hidden; margin-top:16rpx; }
.progress-inner{ height:100%; background:linear-gradient(135deg,#ff6b2c,#ff8a4c); border-radius:999rpx; }
.progress-text{ display:block; margin-top:10rpx; font-size:24rpx; color:#667085; }
</style>
