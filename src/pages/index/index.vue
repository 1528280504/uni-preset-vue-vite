<template>
  <view class="page">
    <view class="hero">
      <text class="eyebrow">今日训练计划</text>
      <text class="title">动作智练</text>
      <text class="subtitle">AI 帮你练对每一个动作，今天只要跟着做就行。</text>
    </view>

    <view class="plan-card">
      <view class="plan-head">
        <view class="plan-left">
          <text class="plan-icon">{{ selectedPlan.icon }}</text>
          <view>
            <text class="plan-name">{{ selectedPlan.name }}</text>
            <text class="plan-day">第 {{ currentDay }}/{{ selectedPlan.totalDays }} 天</text>
          </view>
        </view>
        <text class="plan-progress">{{ progress }}%</text>
      </view>

      <view class="bar-track">
        <view class="bar-fill" :style="{ width: `${progress}%` }"></view>
      </view>

      <view v-if="todaySchedule" class="today-focus">
        <text class="focus-label">今日重点</text>
        <text class="focus-text">{{ todaySchedule.focus }}</text>
        <view class="focus-actions">
          <text
            v-for="item in todayPlanActions"
            :key="item.id"
            class="focus-action"
          >
            {{ item.icon }} {{ item.name }}
          </text>
        </view>
      </view>

      <view class="plan-cta">
        <button class="primary-btn" @click="goPlanDetail">开始训练</button>
        <button class="ghost-btn mini" @click="changePlan">换计划</button>
      </view>
    </view>

    <view v-if="todayRecommendation.primaryTask" class="task-card">
      <view class="task-head">
        <text class="task-title">今日推荐任务</text>
        <text class="task-badge">{{ taskTypeText(todayRecommendation.primaryTask.type) }}</text>
      </view>
      <text class="task-name">{{ todayRecommendation.primaryTask.title }}</text>
      <text class="task-reason">{{ todayRecommendation.reason }}</text>
      <view class="task-row">
        <button class="primary-btn" @click="startRecommendedTask">直接做这个</button>
        <button class="ghost-btn" @click="showAlternatives">换一个</button>
      </view>
    </view>

    <view v-if="questBoss" class="boss-card">
      <view class="boss-head">
        <text class="boss-title">今日地牢Boss</text>
        <text class="boss-name">{{ questBoss.bossName }}</text>
      </view>
      <text class="boss-issue">当前威胁：{{ questBoss.issueTitle }}</text>
      <view class="boss-track">
        <view class="boss-fill" :style="{ width: `${Math.round((questBoss.hp / questBoss.maxHp) * 100)}%` }"></view>
      </view>
      <view class="boss-meta">
        <text class="boss-hp">生命 {{ questBoss.hp }}/{{ questBoss.maxHp }}</text>
        <text class="boss-defeat">已击败 {{ questBoss.defeats }} 次</text>
      </view>
    </view>

    <view v-if="questDashboard" class="growth-card">
      <view class="growth-top">
        <view class="growth-item">
          <text class="growth-value">🔥 {{ questDashboard.streakDays }}</text>
          <text class="growth-label">连续打卡</text>
        </view>
        <view class="growth-item">
          <text class="growth-value">Lv.{{ questDashboard.level }}</text>
          <text class="growth-label">训练等级</text>
        </view>
        <view class="growth-item">
          <text class="growth-value">⭐ {{ questDashboard.totalStars }}</text>
          <text class="growth-label">累计星星</text>
        </view>
      </view>
      <view class="xp-track">
        <view
          class="xp-fill"
          :style="{ width: `${Math.round((questDashboard.xp / questDashboard.nextLevelXp) * 100)}%` }"
        ></view>
      </view>
      <text class="xp-text">经验 {{ questDashboard.xp }}/{{ questDashboard.nextLevelXp }}</text>
    </view>

    <view v-if="questDashboard" class="daily-card">
      <view class="daily-head">
        <text class="daily-title">今日挑战 {{ questDashboard.challengeDone }}/{{ questDashboard.challengeTotal }}</text>
        <text class="daily-subtitle">完成后开启宝箱进度</text>
      </view>
      <view class="daily-list">
        <view v-for="item in questDashboard.todayChallenges" :key="item.id" class="daily-item">
          <text class="daily-check">{{ item.done ? '✓' : '○' }}</text>
          <text class="daily-text" :class="{ done: item.done }">{{ item.title }}</text>
        </view>
      </view>
      <view class="chest-track">
        <view
          class="chest-fill"
          :style="{ width: `${Math.round((questDashboard.weeklyChestProgress / questDashboard.weeklyChestTarget) * 100)}%` }"
        ></view>
      </view>
      <text class="chest-text">
        本周宝箱 {{ questDashboard.weeklyChestProgress }}/{{ questDashboard.weeklyChestTarget }}
      </text>
      <view class="safety-wrap">
        <button
          v-if="questDashboard.safetyMissionAvailable"
          class="safety-btn"
          @click="runSafetyMission"
        >
          2分钟保链任务（忙也不断链）
        </button>
        <text v-else-if="questDashboard.hasSafetyToday" class="safety-done">
          今日已完成保链任务，连击已续上。
        </text>
        <text v-else-if="questDashboard.hasTrainedToday" class="safety-done">
          今日已完成正式训练，连击稳住。
        </text>
        <text v-else class="safety-done">
          连击已中断，先做一次正式训练可重启连击。
        </text>
      </view>
    </view>

    <view class="section">
      <view class="section-head">
        <text class="section-title">最近训练</text>
        <text class="section-link" @click="goHistory">查看全部</text>
      </view>
      <view v-if="latestRecord" class="latest-card" @click="viewLatest">
        <view class="latest-top">
          <text class="latest-name">{{ latestRecord.actionName }}</text>
          <text class="latest-score">{{ latestRecord.score }} 分</text>
        </view>
        <text class="latest-summary">{{ latestRecord.summary }}</text>
        <text class="latest-time">{{ formatTime(latestRecord.createdAt) }}</text>
      </view>
      <view v-else class="empty-card">
        <text class="empty-title">还没有训练记录</text>
        <text class="empty-subtitle">先完成一次训练，系统会自动调整下一次推荐。</text>
      </view>
    </view>

    <view class="section">
      <view class="section-head">
        <text class="section-title">自由练习</text>
      </view>
      <view class="quick-grid">
        <view
          v-for="item in quickActions"
          :key="item.id"
          class="quick-card"
          @click="goDetail(item.id)"
        >
          <text class="quick-icon">{{ item.icon }}</text>
          <text class="quick-name">{{ item.name }}</text>
          <text class="quick-meta">{{ item.level }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { fitnessActions, getActionById } from '@/utils/fitness/actions'
import { getPlanById, getScheduleForDay, trainingPlans } from '@/utils/fitness/trainingPlans'
import { getHistoryList, getTodayPlanCache, saveTodayPlanCache } from '@/utils/fitness/storage'
import { getTodayRecommendation } from '@/utils/fitness/recommendationEngine'
import { hydrateUserStateFromHistory, saveUserState } from '@/utils/fitness/userState'
import { claimSafetyMission, getQuestDashboard, getTodayBossOverview } from '@/utils/fitness/questEngine'

const history = ref([])
const latestRecord = ref(null)
const userState = ref({
  stage: 'new',
  currentPlanId: 'squat-7d',
  currentDayIndex: 1
})
const todayRecommendation = ref({
  primaryTask: null,
  reason: '',
  alternatives: []
})
const questBoss = ref(null)
const questDashboard = ref(null)
const quickActions = fitnessActions.slice(0, 4)

const selectedPlan = computed(() => getPlanById(userState.value.currentPlanId))
const currentDay = computed(() => Math.max(1, userState.value.currentDayIndex || 1))
const todaySchedule = computed(() => getScheduleForDay(selectedPlan.value, currentDay.value))
const progress = computed(() => Math.round((currentDay.value / selectedPlan.value.totalDays) * 100))
const todayPlanActions = computed(() => {
  return (todaySchedule.value?.actions || [])
    .map(getActionById)
    .filter(Boolean)
})

const taskTypeText = (type) => {
  if (type === 'check') return '复测'
  if (type === 'corrective') return '纠错'
  if (type === 'recovery') return '恢复'
  return '训练'
}

const loadDashboard = () => {
  history.value = getHistoryList()
  latestRecord.value = history.value[0] || null
  userState.value = hydrateUserStateFromHistory()

  const cache = getTodayPlanCache()
  const recommendation = getTodayRecommendation({
    history: history.value,
    userState: userState.value,
    cache
  })
  todayRecommendation.value = recommendation
  questBoss.value = getTodayBossOverview(history.value)
  questDashboard.value = getQuestDashboard()
  if (!cache || cache?.dateKey !== recommendation.dateKey) {
    saveTodayPlanCache(recommendation)
  }
}

onMounted(loadDashboard)
onShow(loadDashboard)

const buildActionDetailUrl = (actionId, reason, task = null) => {
  const query = [
    `id=${actionId}`,
    `planId=${task?.planId || userState.value.currentPlanId || ''}`,
    `taskId=${task?.taskId || ''}`,
    `taskType=${task?.type || ''}`,
    `reason=${encodeURIComponent(reason || '')}`
  ].join('&')
  return `/pages/action-detail/index?${query}`
}

const goPlanDetail = () => {
  uni.navigateTo({
    url: `/pages/plan-detail/index?planId=${selectedPlan.value.id}&day=${currentDay.value}`
  })
}

const changePlan = () => {
  uni.showActionSheet({
    itemList: trainingPlans.map(item => `${item.icon} ${item.name} · ${item.duration}`),
    success: ({ tapIndex }) => {
      const nextPlan = trainingPlans[tapIndex]
      if (!nextPlan) return
      userState.value = saveUserState({
        ...userState.value,
        currentPlanId: nextPlan.id,
        currentDayIndex: 1
      })
      loadDashboard()
    }
  })
}

const startRecommendedTask = () => {
  const task = todayRecommendation.value.primaryTask
  if (!task) return
  uni.navigateTo({
    url: buildActionDetailUrl(task.actionId, todayRecommendation.value.reason, task)
  })
}

const showAlternatives = () => {
  const alternatives = todayRecommendation.value.alternatives || []
  if (!alternatives.length) return
  uni.showActionSheet({
    itemList: alternatives.map(item => `${item.title} · ${item.duration}`),
    success: ({ tapIndex }) => {
      const selected = alternatives[tapIndex]
      if (!selected) return
      uni.navigateTo({
        url: buildActionDetailUrl(selected.actionId, selected.reason, selected)
      })
    }
  })
}

const runSafetyMission = () => {
  const result = claimSafetyMission()
  if (!result?.ok) {
    uni.showToast({
      title: result?.message || '暂时无法保链',
      icon: 'none'
    })
    return
  }

  const levelText = result.leveledUp > 0 ? ` 升至Lv.${result.levelAfter}` : ''
  uni.showToast({
    title: `保链成功 +${result.xpGain}经验${levelText}`,
    icon: 'none'
  })
  loadDashboard()
}

const goHistory = () => uni.switchTab({ url: '/pages/history/index' })

const goDetail = (id) => {
  uni.navigateTo({
    url: buildActionDetailUrl(id, '')
  })
}

const viewLatest = () => {
  if (!latestRecord.value) return
  uni.navigateTo({ url: `/pages/result/index?id=${latestRecord.value.id}` })
}

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${month}-${day}`
}
</script>

<style scoped>
.page{ min-height:100vh; background:#fefcf8; padding:0 28rpx 36rpx; }
.hero{ margin:0 -28rpx; padding:42rpx 28rpx 34rpx; background:linear-gradient(160deg,#fff4e6,#ffe5d9 62%,#fffaf4); color:#2c2c2c; border-bottom-left-radius:36rpx; border-bottom-right-radius:36rpx; }
.eyebrow{ display:block; font-size:22rpx; letter-spacing:4rpx; color:#8b6d5c; }
.title{ display:block; margin-top:10rpx; font-size:54rpx; font-weight:800; color:#2c2c2c; }
.subtitle{ display:block; margin-top:12rpx; font-size:26rpx; line-height:1.7; color:#6b6b6b; }
.plan-card,.task-card,.latest-card,.empty-card,.quick-card{ background:#fff; border-radius:28rpx; padding:28rpx; box-shadow:0 12rpx 28rpx rgba(44,44,44,0.06); }
.plan-card{ margin-top:-16rpx; position:relative; z-index:2; }
.plan-head{ display:flex; justify-content:space-between; gap:14rpx; align-items:flex-start; }
.plan-left{ display:flex; align-items:center; gap:16rpx; flex:1; min-width:0; }
.plan-icon{ font-size:52rpx; }
.plan-name{ display:block; font-size:32rpx; font-weight:800; color:#2c2c2c; }
.plan-day{ display:block; margin-top:8rpx; font-size:22rpx; color:#8b6d5c; }
.plan-progress{ font-size:38rpx; font-weight:800; color:#ff6b35; }
.bar-track{ height:14rpx; border-radius:999rpx; background:#f2e8de; margin-top:16rpx; overflow:hidden; }
.bar-fill{ height:100%; border-radius:999rpx; background:linear-gradient(90deg,#ff6b35,#ff8c61); }
.today-focus{ margin-top:16rpx; background:#fff7ef; border-radius:20rpx; padding:18rpx; }
.focus-label{ display:block; font-size:22rpx; color:#9a5b3e; }
.focus-text{ display:block; margin-top:8rpx; font-size:24rpx; line-height:1.6; color:#4e4038; }
.focus-actions{ display:flex; flex-wrap:wrap; gap:10rpx; margin-top:12rpx; }
.focus-action{ font-size:22rpx; color:#6b6b6b; background:#fff; border-radius:999rpx; padding:8rpx 14rpx; }
.plan-cta,.task-row{ display:flex; gap:14rpx; margin-top:18rpx; }
.primary-btn,.ghost-btn{ flex:1; border-radius:999rpx; font-size:28rpx; }
.primary-btn{ background:linear-gradient(135deg,#ff6b35,#ff8c61); color:#fff; }
.ghost-btn{ background:#fff4e6; color:#8b5d45; border:1rpx solid #f5ddc8; }
.ghost-btn.mini{ flex:0.7; }
.task-card{ margin-top:20rpx; border:1rpx solid #ffe5d9; }
.task-head{ display:flex; justify-content:space-between; align-items:center; }
.task-title{ font-size:30rpx; font-weight:700; color:#2c2c2c; }
.task-badge{ font-size:22rpx; color:#9a5b3e; background:#fff7ef; padding:8rpx 14rpx; border-radius:999rpx; }
.task-name{ display:block; margin-top:10rpx; font-size:30rpx; font-weight:700; color:#2c2c2c; }
.task-reason{ display:block; margin-top:10rpx; font-size:24rpx; line-height:1.7; color:#6b6b6b; }
.boss-card{ margin-top:20rpx; background:linear-gradient(160deg,#1f2937,#374151); border-radius:28rpx; padding:26rpx; color:#fff; box-shadow:0 12rpx 28rpx rgba(31,41,55,0.25); }
.boss-head{ display:flex; justify-content:space-between; align-items:center; gap:12rpx; }
.boss-title{ font-size:22rpx; color:rgba(255,255,255,0.75); }
.boss-name{ font-size:30rpx; font-weight:800; }
.boss-issue{ display:block; margin-top:10rpx; font-size:23rpx; line-height:1.6; color:rgba(255,255,255,0.88); }
.boss-track{ height:14rpx; border-radius:999rpx; overflow:hidden; background:rgba(255,255,255,0.2); margin-top:14rpx; }
.boss-fill{ height:100%; border-radius:999rpx; background:linear-gradient(90deg,#f59e0b,#f97316); }
.boss-meta{ display:flex; justify-content:space-between; align-items:center; margin-top:10rpx; font-size:22rpx; color:rgba(255,255,255,0.9); }
.growth-card,.daily-card{ margin-top:20rpx; background:#fff; border-radius:24rpx; padding:22rpx; box-shadow:0 10rpx 24rpx rgba(44,44,44,0.06); }
.growth-top{ display:flex; gap:10rpx; }
.growth-item{ flex:1; background:#fff7ef; border-radius:16rpx; padding:14rpx; text-align:center; }
.growth-value{ display:block; font-size:28rpx; font-weight:800; color:#9a3412; }
.growth-label{ display:block; margin-top:8rpx; font-size:20rpx; color:#8b6d5c; }
.xp-track{ margin-top:14rpx; height:12rpx; border-radius:999rpx; background:#f2e8de; overflow:hidden; }
.xp-fill{ height:100%; border-radius:999rpx; background:linear-gradient(90deg,#ff6b35,#f59e0b); }
.xp-text{ display:block; margin-top:8rpx; font-size:21rpx; color:#6b6b6b; }
.daily-head{ display:flex; justify-content:space-between; align-items:center; gap:10rpx; }
.daily-title{ font-size:28rpx; font-weight:800; color:#2c2c2c; }
.daily-subtitle{ font-size:20rpx; color:#8b6d5c; }
.daily-list{ margin-top:12rpx; display:flex; flex-direction:column; gap:10rpx; }
.daily-item{ display:flex; align-items:center; gap:10rpx; }
.daily-check{ font-size:26rpx; color:#0f766e; width:30rpx; }
.daily-text{ font-size:23rpx; color:#4e4038; }
.daily-text.done{ color:#0f766e; text-decoration:line-through; }
.chest-track{ margin-top:14rpx; height:12rpx; border-radius:999rpx; background:#f0f4ff; overflow:hidden; }
.chest-fill{ height:100%; border-radius:999rpx; background:linear-gradient(90deg,#6366f1,#8b5cf6); }
.chest-text{ display:block; margin-top:8rpx; font-size:21rpx; color:#6b6b6b; }
.safety-wrap{ margin-top:14rpx; }
.safety-btn{ border-radius:999rpx; font-size:24rpx; background:#ecfdf3; color:#166534; border:1rpx solid #bbf7d0; }
.safety-done{ display:block; font-size:22rpx; line-height:1.7; color:#0f766e; }
.section{ margin-top:26rpx; }
.section-head{ display:flex; justify-content:space-between; align-items:center; margin-bottom:16rpx; }
.section-title{ font-size:30rpx; font-weight:700; color:#2c2c2c; }
.section-link{ font-size:24rpx; color:#ff6b35; }
.latest-top{ display:flex; justify-content:space-between; align-items:center; }
.latest-name{ font-size:30rpx; font-weight:700; color:#2c2c2c; }
.latest-score{ font-size:26rpx; font-weight:700; color:#ff6b35; }
.latest-summary{ display:block; margin-top:10rpx; font-size:24rpx; line-height:1.7; color:#6b6b6b; }
.latest-time{ display:block; margin-top:10rpx; font-size:22rpx; color:#98a2b3; }
.empty-title{ display:block; font-size:30rpx; font-weight:700; color:#2c2c2c; }
.empty-subtitle{ display:block; margin-top:10rpx; font-size:24rpx; line-height:1.7; color:#6b6b6b; }
.quick-grid{ display:grid; grid-template-columns:repeat(2,1fr); gap:14rpx; }
.quick-card{ text-align:center; }
.quick-icon{ display:block; font-size:50rpx; }
.quick-name{ display:block; margin-top:8rpx; font-size:28rpx; font-weight:700; color:#2c2c2c; }
.quick-meta{ display:block; margin-top:8rpx; font-size:22rpx; color:#8b6d5c; }
</style>
