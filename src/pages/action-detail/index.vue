<template>
  <view class="page" v-if="action">
    <view class="hero-card">
      <view class="hero-top">
        <text class="title">{{ action.name }}</text>
        <text class="tag">{{ action.level }}</text>
      </view>
      <text class="summary">{{ action.summary }}</text>
      <view v-if="fromRecommendationReason" class="recommend-box">
        <text class="recommend-label">推荐原因</text>
        <text class="recommend-text">{{ fromRecommendationReason }}</text>
      </view>
      <view class="meta-row">
        <text class="meta">{{ action.target }}</text>
        <text class="meta">{{ action.scene }}</text>
        <text class="meta">{{ action.duration }}</text>
      </view>
    </view>

    <view class="section">
      <text class="section-title">标准动作提示</text>
      <view v-for="(item, index) in action.cues" :key="index" class="list-item">
        <text class="dot">•</text>
        <text class="item-text">{{ item }}</text>
      </view>
    </view>

    <view class="section">
      <text class="section-title">常见错误</text>
      <view v-for="(item, index) in action.mistakes" :key="index" class="list-item warning">
        <text class="dot">•</text>
        <text class="item-text">{{ item }}</text>
      </view>
    </view>

    <view class="section">
      <text class="section-title">练习建议</text>
      <view v-for="(item, index) in action.tips" :key="index" class="list-item">
        <text class="dot">•</text>
        <text class="item-text">{{ item }}</text>
      </view>
    </view>

    <view class="bottom-bar">
      <button class="primary-btn" @click="goRecord">开始拍摄 / 上传视频</button>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getActionById } from '@/utils/fitness/actions'

const action = ref(null)
const planId = ref('')
const taskId = ref('')
const taskType = ref('')
const fromRecommendationReason = ref('')

onLoad((options) => {
  action.value = getActionById(options?.id)
  planId.value = options?.planId || ''
  taskId.value = options?.taskId || ''
  taskType.value = options?.taskType || ''
  fromRecommendationReason.value = options?.reason ? decodeURIComponent(options.reason) : ''
})

const goRecord = () => {
  if (!action.value) return
  const query = [
    `actionId=${action.value.id}`,
    `planId=${planId.value}`,
    `taskId=${taskId.value}`,
    `taskType=${taskType.value}`,
    `reason=${encodeURIComponent(fromRecommendationReason.value)}`
  ].join('&')
  uni.navigateTo({
    url: `/pages/record/index?${query}`
  })
}
</script>

<style scoped>
.page { min-height: 100vh; background:#f5f7fa; padding:28rpx 28rpx 170rpx; }
.hero-card,.section { background:#fff; border-radius:28rpx; padding:28rpx; box-shadow:0 12rpx 28rpx rgba(15,23,42,0.06); margin-bottom:22rpx; }
.hero-top{ display:flex; justify-content:space-between; align-items:center; margin-bottom:14rpx; }
.title{ font-size:40rpx; font-weight:700; color:#17212b; }
.tag{ padding:8rpx 16rpx; background:#fff2eb; color:#ff6b2c; border-radius:999rpx; font-size:22rpx; }
.summary{ font-size:26rpx; color:#4b5563; line-height:1.7; }
.recommend-box{ margin-top:18rpx; background:#fff7ed; border-radius:20rpx; padding:18rpx; }
.recommend-label{ display:block; font-size:22rpx; color:#c2410c; }
.recommend-text{ display:block; margin-top:8rpx; font-size:24rpx; line-height:1.6; color:#9a3412; }
.meta-row { display:flex; flex-wrap:wrap; gap:12rpx; margin-top:20rpx; }
.meta { background:#f2f4f7; color:#667085; padding:10rpx 16rpx; border-radius:999rpx; font-size:22rpx; }
.section-title{ display:block; font-size:30rpx; font-weight:700; color:#17212b; margin-bottom:16rpx; }
.list-item{ display:flex; align-items:flex-start; gap:10rpx; padding:8rpx 0; }
.dot{ color:#ff6b2c; font-size:28rpx; line-height:1.6; }
.warning .dot{ color:#ef4444; }
.item-text{ flex:1; font-size:26rpx; color:#4b5563; line-height:1.7; }
.bottom-bar{ position:fixed; left:0; right:0; bottom:0; background:#fff; padding:20rpx 28rpx 32rpx; box-shadow:0 -8rpx 20rpx rgba(15,23,42,0.06); }
.primary-btn{ background:linear-gradient(135deg,#ff6b2c,#ff8a4c); color:#fff; border-radius:999rpx; font-size:30rpx; font-weight:700; }
</style>
