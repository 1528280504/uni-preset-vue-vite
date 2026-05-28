<template>
  <view class="page" v-if="result">
    <view class="score-card">
      <text class="score-label">本次动作完成度</text>
      <text class="score">{{ result.score }}</text>
      <text class="summary">{{ result.summary }}</text>
      <view class="meta-row">
        <text class="meta">{{ result.actionName }}</text>
        <text class="meta">{{ result.clipDuration }}</text>
        <text class="meta">{{ result.scoreLabel || scoreLevel.label }}</text>
        <text v-if="result.analysisMode === 'real'" class="meta">真实识别</text>
      </view>
    </view>

    <view class="next-step-card">
      <text class="next-step-label">下一次最值得先做的事</text>
      <text class="next-step-title">{{ primaryIssue?.title || result.priority?.title || '继续保持本次训练节奏' }}</text>
      <text class="next-step-desc">
        {{ primaryIssue?.fix || result.priority?.fix || '建议继续完成 2-3 次同动作训练，形成稳定的动作记忆。' }}
      </text>
    </view>

    <view v-if="questBattle" class="section-card quest-card">
      <text class="section-title">动作地牢结算</text>
      <view class="quest-head">
        <text class="quest-boss">{{ questBattle.bossName }}</text>
        <text class="quest-damage">-{{ questBattle.damage }} HP</text>
      </view>
      <text class="quest-intro">{{ questBattle.bossIntro }}</text>
      <view class="quest-track">
        <view
          class="quest-fill"
          :style="{ width: `${Math.round((questBattle.hpAfter / questBattle.maxHp) * 100)}%` }"
        ></view>
      </view>
      <text class="quest-hp">剩余生命：{{ questBattle.hpAfter }}/{{ questBattle.maxHp }}</text>
      <text v-if="questBattle.defeated" class="quest-win">你击败了这个Boss，下一次会遇到更高阶挑战。</text>
      <view class="reward-strip">
        <text class="reward-item">⭐ +{{ questBattle.stars }}</text>
        <text class="reward-item">XP +{{ questBattle.xpGain }}</text>
        <text class="reward-item">🔥 连击 {{ questBattle.streakDays }} 天</text>
      </view>
      <text v-if="questBattle.leveledUp > 0" class="level-up-text">
        等级提升：Lv.{{ questBattle.levelBefore }} -> Lv.{{ questBattle.levelAfter }}
      </text>
      <view class="daily-strip" v-if="questBattle.dailyChallengeSummary">
        <text class="daily-strip-text">
          今日挑战完成 {{ questBattle.dailyChallengeSummary.done }}/{{ questBattle.dailyChallengeSummary.total }}
        </text>
      </view>
      <view class="next-quest">
        <text class="next-quest-title">下一击任务：{{ questBattle.nextQuest.title }}</text>
        <text class="next-quest-desc">{{ questBattle.nextQuest.description }}</text>
      </view>
    </view>

    <view v-if="metricCards.length" class="section-card">
      <text class="section-title">这次动作拆开看</text>
      <view class="metric-grid">
        <view v-for="(item, index) in metricCards" :key="index" class="metric-card" :class="item.tone">
          <text class="metric-label">{{ item.label }}</text>
          <text class="metric-value">{{ item.value }}</text>
          <text class="metric-desc">{{ item.description }}</text>
        </view>
      </view>
    </view>

    <view v-if="sameActionHistory.length" class="section-card">
      <text class="section-title">和最近几次比</text>
      <view class="trend-strip">
        <view class="trend-item">
          <text class="trend-value">{{ sameActionHistory.length }}</text>
          <text class="trend-label">该动作累计</text>
        </view>
        <view class="trend-item">
          <text class="trend-value">{{ actionAverageScore }}</text>
          <text class="trend-label">平均得分</text>
        </view>
        <view class="trend-item">
          <text class="trend-value" :class="{ up: actionScoreTrend >= 0, down: actionScoreTrend < 0 }">
            {{ actionScoreTrendText }}
          </text>
          <text class="trend-label">较上次</text>
        </view>
      </view>
      <text v-if="repeatedIssueText" class="trend-note">{{ repeatedIssueText }}</text>
    </view>

    <view class="section-card">
      <text class="section-title">当前最需要先改的点</text>
      <view v-for="(issue, index) in result.issues" :key="index" class="issue-card">
        <text class="issue-title">{{ issue.title }}</text>
        <text class="issue-detail">{{ issue.detail }}</text>
        <view class="fix-box">
          <text class="fix-label">建议</text>
          <text class="fix-text">{{ issue.fix }}</text>
        </view>
      </view>
    </view>

    <view class="section-card">
      <text class="section-title">本次训练建议</text>
      <view class="coach-tip" v-for="(tip, index) in trainingPlan" :key="index">
        <text class="coach-index">{{ index + 1 }}</text>
        <text class="coach-text">{{ tip }}</text>
      </view>
    </view>

    <view class="cta-row">
      <button class="ghost-btn" @click="goHistory">查看训练记录</button>
      <button class="primary-btn" @click="trainAgain">再练一次</button>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { getHistoryById, getHistoryList } from '@/utils/fitness/storage'
import { settleQuestBattleForRecord } from '@/utils/fitness/questEngine'

const result = ref(null)
const history = ref([])
const questBattle = ref(null)

onLoad((options) => {
  history.value = getHistoryList()
  result.value = getHistoryById(options?.id)
  if (result.value) {
    const battle = settleQuestBattleForRecord(result.value, history.value)
    if (battle) {
      questBattle.value = {
        ...battle,
        maxHp: battle.maxHp || battle.hpBefore || 100
      }
    }
  }
})

const primaryIssue = computed(() => result.value?.issues?.[0] || null)
const metricCards = computed(() => result.value?.metricCards || [])
const sameActionHistory = computed(() => {
  if (!result.value?.actionId) return []
  return history.value.filter(item => item.actionId === result.value.actionId)
})
const currentActionIndex = computed(() => {
  if (!result.value?.id) return -1
  return sameActionHistory.value.findIndex(item => item.id === result.value.id)
})
const actionAverageScore = computed(() => {
  if (!sameActionHistory.value.length) return '--'
  const total = sameActionHistory.value.reduce((sum, item) => sum + (item.score || 0), 0)
  return Math.round(total / sameActionHistory.value.length)
})
const actionScoreTrend = computed(() => {
  const currentIndex = currentActionIndex.value
  if (currentIndex < 0) return 0
  const currentRecord = sameActionHistory.value[currentIndex]
  const previousRecord = sameActionHistory.value[currentIndex + 1]
  if (!currentRecord || !previousRecord) return 0
  return (currentRecord.score || 0) - (previousRecord.score || 0)
})
const actionScoreTrendText = computed(() => {
  const currentIndex = currentActionIndex.value
  if (currentIndex < 0 || !sameActionHistory.value[currentIndex + 1]) return '刚开始'
  return actionScoreTrend.value >= 0 ? `+${actionScoreTrend.value}` : `${actionScoreTrend.value}`
})
const repeatedIssueText = computed(() => {
  const issueTitle = primaryIssue.value?.title
  if (!issueTitle) return ''
  const count = sameActionHistory.value.filter(item =>
    (item.issues || []).some(issue => issue.title === issueTitle)
  ).length
  if (count < 2) return ''
  return `“${issueTitle}”在这个动作里已出现 ${count} 次，说明它值得作为下一阶段的唯一重点。`
})
const scoreLevel = computed(() => {
  const score = result.value?.score || 0
  if (score >= 85) return { label: '动作较稳定' }
  if (score >= 70) return { label: '还有明显可优化点' }
  return { label: '建议先回到基础动作' }
})
const trainingPlan = computed(() => {
  const action = result.value?.actionName || '当前动作'
  if (result.value?.coachTips?.length) return result.value.coachTips
  return [
    `下一次训练先继续做 ${action}，减少数量，优先保证动作标准。`,
    `每次练完后回看视频，只盯住 1 个最关键问题，不要一次改太多。`,
    `连续 2-3 次训练后再对比分数和问题是否减少，建立可感知的进步。`
  ]
})

const goHistory = () => {
  uni.switchTab({ url: '/pages/history/index' })
}

const trainAgain = () => {
  if (!result.value) return
  uni.redirectTo({
    url: `/pages/record/index?actionId=${result.value.actionId}`
  })
}
</script>

<style scoped>
.page{ min-height:100vh; background:#f5f7fa; padding:28rpx; }
.score-card,.section-card,.next-step-card{ background:#fff; border-radius:28rpx; padding:28rpx; box-shadow:0 12rpx 28rpx rgba(15,23,42,0.06); margin-bottom:22rpx; }
.score-card{ background:linear-gradient(160deg,#17212b,#263342); color:#fff; }
.score-label{ display:block; font-size:24rpx; color:rgba(255,255,255,0.72); }
.score{ display:block; margin-top:18rpx; font-size:92rpx; line-height:1; font-weight:800; color:#ffb084; }
.summary{ display:block; margin-top:18rpx; font-size:27rpx; line-height:1.7; color:rgba(255,255,255,0.9); }
.meta-row{ display:flex; gap:12rpx; flex-wrap:wrap; margin-top:22rpx; }
.meta{ background:rgba(255,255,255,0.12); color:#fff; padding:10rpx 16rpx; border-radius:999rpx; font-size:22rpx; }
.next-step-card{ background:#fff7ed; }
.next-step-label{ display:block; font-size:22rpx; color:#c2410c; }
.next-step-title{ display:block; margin-top:10rpx; font-size:30rpx; font-weight:700; color:#9a3412; }
.next-step-desc{ display:block; margin-top:10rpx; font-size:25rpx; line-height:1.7; color:#9a3412; }
.section-title{ display:block; font-size:30rpx; font-weight:700; color:#17212b; margin-bottom:16rpx; }
.metric-grid{ display:flex; flex-direction:column; gap:16rpx; }
.quest-card{ background:linear-gradient(160deg,#fff7ed,#fff1f2); border:1rpx solid #ffd9c7; }
.quest-head{ display:flex; justify-content:space-between; align-items:center; }
.quest-boss{ font-size:30rpx; font-weight:800; color:#7c2d12; }
.quest-damage{ font-size:26rpx; font-weight:700; color:#c2410c; }
.quest-intro{ display:block; margin-top:10rpx; font-size:23rpx; line-height:1.6; color:#9a3412; }
.quest-track{ height:16rpx; border-radius:999rpx; overflow:hidden; background:#fed7aa; margin-top:14rpx; }
.quest-fill{ height:100%; border-radius:999rpx; background:linear-gradient(90deg,#f97316,#ea580c); }
.quest-hp{ display:block; margin-top:10rpx; font-size:22rpx; color:#7c2d12; }
.quest-win{ display:block; margin-top:10rpx; font-size:23rpx; color:#0f766e; }
.reward-strip{ margin-top:12rpx; display:flex; flex-wrap:wrap; gap:8rpx; }
.reward-item{ font-size:22rpx; color:#7c2d12; background:#fff; border-radius:999rpx; padding:6rpx 12rpx; }
.level-up-text{ display:block; margin-top:10rpx; font-size:23rpx; color:#6d28d9; font-weight:700; }
.daily-strip{ margin-top:10rpx; }
.daily-strip-text{ font-size:22rpx; color:#7c2d12; }
.next-quest{ margin-top:14rpx; background:#fff; border-radius:16rpx; padding:16rpx; }
.next-quest-title{ display:block; font-size:24rpx; font-weight:700; color:#7c2d12; }
.next-quest-desc{ display:block; margin-top:8rpx; font-size:23rpx; line-height:1.6; color:#6b4f3f; }
.metric-card{ border-radius:22rpx; padding:22rpx; background:#f8fafc; }
.metric-card.good{ background:#ecfdf3; }
.metric-card.warn{ background:#fff7ed; }
.metric-card.risk{ background:#fef3f2; }
.metric-label{ display:block; font-size:24rpx; color:#667085; }
.metric-value{ display:block; margin-top:8rpx; font-size:34rpx; font-weight:800; color:#17212b; }
.metric-desc{ display:block; margin-top:10rpx; font-size:24rpx; line-height:1.7; color:#475467; }
.trend-strip{ display:flex; gap:14rpx; }
.trend-item{ flex:1; background:#f8fafc; border-radius:20rpx; padding:20rpx; }
.trend-value{ display:block; font-size:34rpx; font-weight:800; color:#17212b; }
.trend-value.up{ color:#027a48; }
.trend-value.down{ color:#b42318; }
.trend-label{ display:block; margin-top:8rpx; font-size:22rpx; color:#667085; }
.trend-note{ display:block; margin-top:16rpx; font-size:24rpx; line-height:1.7; color:#475467; }
.issue-card{ background:#f8fafc; border-radius:22rpx; padding:22rpx; margin-bottom:18rpx; }
.issue-title{ display:block; font-size:28rpx; font-weight:700; color:#17212b; }
.issue-detail{ display:block; margin-top:10rpx; font-size:25rpx; line-height:1.7; color:#475467; }
.fix-box{ margin-top:16rpx; background:#fff2eb; padding:18rpx; border-radius:18rpx; }
.fix-label{ display:block; font-size:22rpx; font-weight:700; color:#ff6b2c; }
.fix-text{ display:block; margin-top:8rpx; font-size:25rpx; line-height:1.7; color:#9a3412; }
.coach-tip{ display:flex; align-items:flex-start; gap:14rpx; padding:12rpx 0; }
.coach-index{ width:40rpx; height:40rpx; border-radius:50%; background:#fff2eb; color:#ff6b2c; text-align:center; line-height:40rpx; font-size:22rpx; font-weight:700; }
.coach-text{ flex:1; font-size:25rpx; line-height:1.7; color:#475467; }
.cta-row{ display:flex; gap:18rpx; margin-top:28rpx; }
.ghost-btn,.primary-btn{ flex:1; border-radius:999rpx; font-size:28rpx; }
.ghost-btn{ background:#eef2f6; color:#17212b; }
.primary-btn{ background:linear-gradient(135deg,#ff6b2c,#ff8a4c); color:#fff; }
</style>
