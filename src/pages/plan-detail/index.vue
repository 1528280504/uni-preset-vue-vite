<template>
  <view class="page">
    <view class="hero-card">
      <view class="hero-top">
        <text class="hero-icon">{{ plan.icon }}</text>
        <view class="hero-main">
          <text class="hero-title">{{ plan.name }}</text>
          <text class="hero-subtitle">{{ plan.description }}</text>
        </view>
      </view>
      <view class="meta-row">
        <text class="meta">{{ plan.level }}</text>
        <text class="meta">{{ plan.duration }}</text>
        <text class="meta">第 {{ currentDay }}/{{ plan.totalDays }} 天</text>
      </view>
    </view>

    <view class="progress-card">
      <view class="progress-head">
        <text class="block-title">训练进度</text>
        <text class="progress-value">{{ progress }}%</text>
      </view>
      <text class="progress-desc">已完成 {{ completedDays }}/{{ plan.totalDays }} 天</text>
      <view class="bar-track">
        <view class="bar-fill" :style="{ width: `${progress}%` }"></view>
      </view>
    </view>

    <view v-if="todaySchedule" class="today-card">
      <text class="block-title">今日训练（第{{ currentDay }}天）</text>
      <text class="today-focus">{{ todaySchedule.focus }}</text>
      <view
        v-for="item in todayActions"
        :key="item.id"
        class="action-item"
        @click="goAction(item.id)"
      >
        <text class="action-icon">{{ item.icon }}</text>
        <view class="action-main">
          <text class="action-name">{{ item.name }}</text>
          <text class="action-sets">{{ item.sets }}</text>
        </view>
        <text class="action-arrow">›</text>
      </view>
    </view>

    <view class="schedule-card">
      <text class="block-title">完整训练安排</text>
      <view
        v-for="item in displaySchedule"
        :key="item.day"
        class="schedule-item"
        :class="{ active: item.day === currentDay, done: item.day < currentDay }"
      >
        <view class="schedule-head">
          <text class="schedule-day">第{{ item.day }}天</text>
          <text v-if="item.day < currentDay" class="schedule-status done">已完成</text>
          <text v-else-if="item.day === currentDay" class="schedule-status active">进行中</text>
          <text v-else class="schedule-status">待开始</text>
        </view>
        <text class="schedule-focus">{{ item.focus }}</text>
        <view class="schedule-actions">
          <text v-for="actionId in item.actions" :key="`${item.day}-${actionId}`" class="action-tag">
            {{ getActionLabel(actionId) }}
          </text>
        </view>
      </view>
    </view>

    <view class="footer">
      <button class="primary-btn" @click="startTodayTraining">开始今日训练</button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getActionById } from '@/utils/fitness/actions'
import { getPlanById, getScheduleForDay } from '@/utils/fitness/trainingPlans'

const plan = ref(getPlanById('squat-7d'))
const currentDay = ref(1)

onLoad((options) => {
  plan.value = getPlanById(options?.planId)
  currentDay.value = Math.max(1, Number(options?.day || 1))
})

const completedDays = computed(() => Math.max(currentDay.value - 1, 0))
const progress = computed(() => Math.round((completedDays.value / plan.value.totalDays) * 100))
const todaySchedule = computed(() => getScheduleForDay(plan.value, currentDay.value))
const displaySchedule = computed(() => {
  return plan.value.schedule.slice(0, plan.value.totalDays)
})
const todayActions = computed(() => {
  return (todaySchedule.value?.actions || [])
    .map(getActionById)
    .filter(Boolean)
})

const getActionLabel = (actionId) => {
  const action = getActionById(actionId)
  return action?.name || '动作'
}

const goAction = (actionId) => {
  const reason = todaySchedule.value?.focus || ''
  uni.navigateTo({
    url: `/pages/action-detail/index?id=${actionId}&planId=${plan.value.id}&reason=${encodeURIComponent(reason)}`
  })
}

const startTodayTraining = () => {
  const firstAction = todayActions.value[0]
  if (!firstAction) return
  goAction(firstAction.id)
}
</script>

<style scoped>
.page{ min-height:100vh; background:#fefcf8; padding:28rpx 28rpx 180rpx; }
.hero-card,.progress-card,.today-card,.schedule-card{ background:#fff; border-radius:28rpx; padding:28rpx; box-shadow:0 12rpx 28rpx rgba(44,44,44,0.06); margin-bottom:22rpx; }
.hero-top{ display:flex; gap:16rpx; }
.hero-icon{ font-size:56rpx; }
.hero-main{ flex:1; }
.hero-title{ display:block; font-size:34rpx; font-weight:800; color:#2c2c2c; }
.hero-subtitle{ display:block; margin-top:8rpx; font-size:24rpx; line-height:1.6; color:#6b6b6b; }
.meta-row{ display:flex; flex-wrap:wrap; gap:10rpx; margin-top:16rpx; }
.meta{ padding:8rpx 14rpx; border-radius:999rpx; font-size:22rpx; color:#8b5d45; background:#fff4e6; }
.progress-head{ display:flex; justify-content:space-between; align-items:center; }
.block-title{ font-size:30rpx; font-weight:700; color:#2c2c2c; }
.progress-value{ font-size:36rpx; font-weight:800; color:#ff6b35; }
.progress-desc{ display:block; margin-top:8rpx; font-size:24rpx; color:#6b6b6b; }
.bar-track{ height:14rpx; border-radius:999rpx; background:#f2e8de; margin-top:16rpx; overflow:hidden; }
.bar-fill{ height:100%; background:linear-gradient(90deg,#ff6b35,#ff8c61); border-radius:999rpx; }
.today-focus{ display:block; margin-top:8rpx; font-size:24rpx; line-height:1.7; color:#6b6b6b; }
.action-item{ margin-top:14rpx; background:#fff7ef; border-radius:20rpx; padding:18rpx; display:flex; gap:14rpx; align-items:center; }
.action-icon{ font-size:40rpx; }
.action-main{ flex:1; }
.action-name{ display:block; font-size:28rpx; font-weight:700; color:#2c2c2c; }
.action-sets{ display:block; margin-top:8rpx; font-size:22rpx; color:#6b6b6b; }
.action-arrow{ font-size:34rpx; color:#8b6d5c; }
.schedule-item{ margin-top:14rpx; background:#f8f8f8; border-radius:18rpx; padding:16rpx; border:1rpx solid #ececec; }
.schedule-item.active{ background:#fff7ef; border-color:#ffd8c7; }
.schedule-item.done{ background:#f3fbf6; border-color:#d7f0df; }
.schedule-head{ display:flex; justify-content:space-between; align-items:center; }
.schedule-day{ font-size:24rpx; font-weight:700; color:#2c2c2c; }
.schedule-status{ font-size:20rpx; color:#6b6b6b; }
.schedule-status.active{ color:#c25420; }
.schedule-status.done{ color:#0a7d3f; }
.schedule-focus{ display:block; margin-top:8rpx; font-size:23rpx; line-height:1.6; color:#6b6b6b; }
.schedule-actions{ display:flex; flex-wrap:wrap; gap:8rpx; margin-top:10rpx; }
.action-tag{ font-size:20rpx; color:#6b6b6b; background:#fff; border-radius:999rpx; padding:6rpx 12rpx; }
.footer{ position:fixed; left:0; right:0; bottom:0; background:#fff; padding:20rpx 28rpx 30rpx; box-shadow:0 -8rpx 20rpx rgba(44,44,44,0.06); }
.primary-btn{ width:100%; border-radius:999rpx; font-size:30rpx; background:linear-gradient(135deg,#ff6b35,#ff8c61); color:#fff; }
</style>
