<template>
  <view class="page">
    <view class="user-card">
      <view class="avatar">U</view>
      <view class="user-main">
        <text class="user-name">健身新手</text>
        <text class="user-subtitle">已坚持训练 {{ streakDays }} 天</text>
      </view>
    </view>

    <view class="section-card">
      <text class="section-title">我的数据</text>
      <view class="stat-row">
        <text class="stat-label">总训练次数</text>
        <text class="stat-value">{{ totalTrainings }} 次</text>
      </view>
      <view class="stat-row">
        <text class="stat-label">累计训练时长</text>
        <text class="stat-value">{{ totalDurationText }}</text>
      </view>
      <view class="stat-row">
        <text class="stat-label">平均完成度</text>
        <text class="stat-value">{{ averageScore }} 分</text>
      </view>
    </view>

    <view class="section-card">
      <text class="section-title">成就徽章</text>
      <view class="badge-grid">
        <view class="badge-item">
          <view class="badge-icon gold">🏆</view>
          <text class="badge-text">首次训练</text>
        </view>
        <view class="badge-item">
          <view class="badge-icon green">🔥</view>
          <text class="badge-text">连续7天</text>
        </view>
        <view class="badge-item lock">
          <view class="badge-icon gray">💪</view>
          <text class="badge-text">10次训练</text>
        </view>
        <view class="badge-item lock">
          <view class="badge-icon gray">⭐</view>
          <text class="badge-text">90分达成</text>
        </view>
      </view>
    </view>

    <view class="menu-card">
      <view class="menu-item">
        <text class="menu-text">常见问题</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item">
        <text class="menu-text">使用指南</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item">
        <text class="menu-text">关于动作智练</text>
        <text class="menu-arrow">›</text>
      </view>
      <view class="menu-item" @click="goPoc">
        <text class="menu-text">打开深蹲识别 PoC</text>
        <text class="menu-arrow">›</text>
      </view>
    </view>

    <text class="version">版本 1.0.0</text>
  </view>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getHistoryList } from '@/utils/fitness/storage'
import { getAverageScore } from '@/utils/fitness/historySummary'

const history = ref([])

const loadHistory = () => {
  history.value = getHistoryList()
}

onMounted(loadHistory)
onShow(loadHistory)

const totalTrainings = computed(() => history.value.length)
const averageScore = computed(() => getAverageScore(history.value))
const streakDays = computed(() => Math.min(Math.max(totalTrainings.value, 1), 8))
const totalDurationText = computed(() => {
  const totalMinutes = Math.max(totalTrainings.value * 12, 0)
  if (totalMinutes < 60) return `${totalMinutes} 分钟`
  return `${(totalMinutes / 60).toFixed(1)} 小时`
})

const goPoc = () => {
  uni.navigateTo({
    url: '/pages/squat-poc/index'
  })
}
</script>

<style scoped>
.page{ min-height:100vh; background:#fefcf8; padding:28rpx; }
.user-card,.section-card,.menu-card{ background:#fff; border-radius:28rpx; padding:26rpx; box-shadow:0 12rpx 28rpx rgba(44,44,44,0.06); margin-bottom:22rpx; }
.user-card{ display:flex; gap:16rpx; align-items:center; }
.avatar{ width:90rpx; height:90rpx; border-radius:50%; background:linear-gradient(135deg,#ff6b35,#ff8c61); color:#fff; text-align:center; line-height:90rpx; font-size:38rpx; font-weight:700; }
.user-main{ flex:1; }
.user-name{ display:block; font-size:34rpx; font-weight:800; color:#2c2c2c; }
.user-subtitle{ display:block; margin-top:8rpx; font-size:24rpx; color:#6b6b6b; }
.section-title{ display:block; font-size:30rpx; font-weight:700; color:#2c2c2c; margin-bottom:16rpx; }
.stat-row{ display:flex; justify-content:space-between; align-items:center; padding:10rpx 0; }
.stat-label{ font-size:24rpx; color:#6b6b6b; }
.stat-value{ font-size:30rpx; font-weight:800; color:#ff6b35; }
.badge-grid{ display:grid; grid-template-columns:repeat(4,1fr); gap:12rpx; }
.badge-item{ text-align:center; }
.badge-item.lock{ opacity:0.4; }
.badge-icon{ width:66rpx; height:66rpx; margin:0 auto; border-radius:50%; text-align:center; line-height:66rpx; font-size:30rpx; }
.badge-icon.gold{ background:linear-gradient(135deg,#ffd166,#ff9f1c); }
.badge-icon.green{ background:linear-gradient(135deg,#95d5b2,#52b788); }
.badge-icon.gray{ background:#ececec; }
.badge-text{ display:block; margin-top:8rpx; font-size:20rpx; color:#6b6b6b; }
.menu-item{ display:flex; justify-content:space-between; align-items:center; padding:18rpx 0; border-bottom:1rpx solid #f0f0f0; }
.menu-item:last-child{ border-bottom:none; }
.menu-text{ font-size:26rpx; color:#2c2c2c; }
.menu-arrow{ font-size:32rpx; color:#8b6d5c; }
.version{ display:block; text-align:center; font-size:22rpx; color:#98a2b3; margin-top:14rpx; }
</style>
