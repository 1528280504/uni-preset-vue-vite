<template>
  <view class="page">
    <view class="hero">
      <text class="title">训练记录</text>
      <text class="subtitle">持续练习，才能看见进步</text>
    </view>

    <view v-if="history.length" class="stats-grid">
      <view class="stat-card">
        <text class="stat-value">{{ history.length }}</text>
        <text class="stat-label">总训练次数</text>
      </view>
      <view class="stat-card">
        <text class="stat-value">{{ recentCount }}</text>
        <text class="stat-label">本周训练</text>
      </view>
      <view class="stat-card">
        <text class="stat-value">{{ averageScore }}</text>
        <text class="stat-label">平均得分</text>
      </view>
    </view>

    <view v-if="questDashboard" class="quest-progress-card">
      <view class="quest-row">
        <text class="quest-value">🔥 {{ questDashboard.streakDays }}</text>
        <text class="quest-value">Lv.{{ questDashboard.level }}</text>
        <text class="quest-value">⭐ {{ questDashboard.totalStars }}</text>
      </view>
      <view class="quest-track">
        <view class="quest-fill" :style="{ width: `${Math.round((questDashboard.xp / questDashboard.nextLevelXp) * 100)}%` }"></view>
      </view>
      <text class="quest-text">经验 {{ questDashboard.xp }}/{{ questDashboard.nextLevelXp }} · 今日挑战 {{ questDashboard.challengeDone }}/{{ questDashboard.challengeTotal }}</text>
    </view>

    <view v-if="bossCodex.length" class="codex-card">
      <text class="codex-title">Boss图鉴</text>
      <text class="codex-subtitle">看清问题复发节奏，持续追击直到稳定击败</text>
      <view class="codex-list">
        <view v-for="item in bossCodex" :key="item.bossId" class="codex-item">
          <view class="codex-head">
            <text class="codex-name">{{ item.bossName }}</text>
            <text class="codex-rate">复发率 {{ item.recurrenceRate }}%</text>
          </view>
          <text class="codex-issue">问题：{{ item.issueTitle }}</text>
          <text class="codex-meta">
            遭遇 {{ item.encounterCount }} 次 · 击败 {{ item.defeats }} 次 · 平均伤害 {{ item.averageDamage }}
          </text>
          <text class="codex-meta" v-if="item.lastSeenAt">最近遭遇：{{ formatDate(item.lastSeenAt) }}</text>
          <text class="codex-history">
            击败史：{{ item.defeatHistory?.length ? item.defeatHistory.join('、') : '暂无击败记录' }}
          </text>
        </view>
      </view>
    </view>

    <scroll-view class="filter-row" scroll-x>
      <view
        v-for="item in actionFilters"
        :key="item.value"
        class="filter-pill"
        :class="{ active: activeFilter === item.value }"
        @click="activeFilter = item.value"
      >
        {{ item.label }}
      </view>
    </scroll-view>

    <view v-if="!filteredHistory.length" class="empty-card">
      <text class="empty-title">还没有训练记录</text>
      <text class="empty-subtitle">先完成一次动作分析，再回来查看你的进步轨迹。</text>
      <button class="primary-btn" @click="goActions">去选动作</button>
    </view>

    <view v-else class="list">
      <view v-for="item in filteredHistory" :key="item.id" class="record-card" @click="viewResult(item.id)">
        <view class="record-top">
          <view class="record-main">
            <text class="record-name">{{ item.actionName }}</text>
            <text class="record-time">{{ formatTime(item.createdAt) }}</text>
          </view>
          <view class="record-score">
            <text class="score-value">{{ item.score }}</text>
            <text class="score-label">分</text>
          </view>
        </view>
        <view class="record-issue">
          <text class="issue-label">主要问题：</text>
          <text class="issue-text">{{ item.issues?.[0]?.title || '动作基础较稳定' }}</text>
        </view>
        <text class="record-summary">{{ item.summary }}</text>
      </view>
    </view>

    <view v-if="topIssue" class="trend-card">
      <text class="trend-title">进步趋势</text>
      <text class="trend-desc">
        最近最常见的问题是“{{ topIssue.title }}”，继续针对它练习，最容易拉升你的稳定性得分。
      </text>
      <text class="trend-fix">建议：{{ topIssue.latestFix }}</text>
    </view>
  </view>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { getHistoryList } from '@/utils/fitness/storage'
import { getAverageScore, getWeakIssueSummary } from '@/utils/fitness/historySummary'
import { getBossCodex, getQuestDashboard } from '@/utils/fitness/questEngine'

const history = ref([])
const activeFilter = ref('all')
const questDashboard = ref(null)
const bossCodex = ref([])

const loadHistory = () => {
  history.value = getHistoryList()
  questDashboard.value = getQuestDashboard()
  bossCodex.value = getBossCodex()
}

onMounted(loadHistory)
onShow(loadHistory)

const actionFilters = computed(() => {
  const names = Array.from(new Set(history.value.map(item => item.actionName).filter(Boolean)))
  return [{ label: '全部', value: 'all' }, ...names.map(name => ({ label: name, value: name }))]
})

const filteredHistory = computed(() => {
  if (activeFilter.value === 'all') return history.value
  return history.value.filter(item => item.actionName === activeFilter.value)
})

const averageScore = computed(() => getAverageScore(history.value))
const topIssue = computed(() => getWeakIssueSummary(history.value)[0] || null)
const recentCount = computed(() => {
  const now = Date.now()
  const windowMs = 7 * 24 * 60 * 60 * 1000
  return history.value.filter(item => now - (item.createdAt || 0) <= windowMs).length
})

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${month}-${day}`
}

const formatDate = (timestamp) => {
  const date = new Date(timestamp)
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${month}-${day}`
}

const goActions = () => uni.switchTab({ url: '/pages/actions/index' })
const viewResult = (id) => uni.navigateTo({ url: `/pages/result/index?id=${id}` })
</script>

<style scoped>
.page{ min-height:100vh; background:#fefcf8; padding:28rpx; }
.hero{ padding:10rpx 0 20rpx; }
.title{ display:block; font-size:42rpx; font-weight:800; color:#2c2c2c; }
.subtitle{ display:block; margin-top:10rpx; font-size:26rpx; color:#6b6b6b; }
.stats-grid{ display:grid; grid-template-columns:repeat(3,1fr); gap:12rpx; margin-bottom:18rpx; }
.stat-card{ background:#fff; border-radius:20rpx; padding:18rpx; text-align:center; box-shadow:0 8rpx 20rpx rgba(44,44,44,0.06); }
.stat-value{ display:block; font-size:38rpx; font-weight:800; color:#ff6b35; }
.stat-label{ display:block; margin-top:8rpx; font-size:20rpx; color:#6b6b6b; }
.quest-progress-card{ background:#fff; border-radius:22rpx; padding:18rpx; margin-bottom:16rpx; box-shadow:0 8rpx 20rpx rgba(44,44,44,0.06); }
.quest-row{ display:flex; justify-content:space-between; align-items:center; }
.quest-value{ font-size:26rpx; font-weight:800; color:#7c2d12; }
.quest-track{ margin-top:10rpx; height:10rpx; border-radius:999rpx; background:#f2e8de; overflow:hidden; }
.quest-fill{ height:100%; border-radius:999rpx; background:linear-gradient(90deg,#ff6b35,#f59e0b); }
.quest-text{ display:block; margin-top:8rpx; font-size:20rpx; color:#6b6b6b; }
.codex-card{ background:#fff; border-radius:22rpx; padding:18rpx; margin-bottom:16rpx; box-shadow:0 8rpx 20rpx rgba(44,44,44,0.06); }
.codex-title{ display:block; font-size:28rpx; font-weight:800; color:#2c2c2c; }
.codex-subtitle{ display:block; margin-top:8rpx; font-size:21rpx; color:#8b6d5c; }
.codex-list{ margin-top:12rpx; display:flex; flex-direction:column; gap:10rpx; }
.codex-item{ background:#fff7ef; border-radius:16rpx; padding:14rpx; }
.codex-head{ display:flex; justify-content:space-between; gap:10rpx; align-items:center; }
.codex-name{ font-size:24rpx; font-weight:700; color:#9a3412; }
.codex-rate{ font-size:21rpx; color:#b45309; }
.codex-issue{ display:block; margin-top:8rpx; font-size:22rpx; color:#4e4038; }
.codex-meta{ display:block; margin-top:6rpx; font-size:21rpx; color:#6b6b6b; }
.codex-history{ display:block; margin-top:6rpx; font-size:21rpx; color:#0f766e; }
.filter-row{ white-space:nowrap; margin-bottom:16rpx; }
.filter-pill{ display:inline-block; margin-right:10rpx; padding:8rpx 16rpx; border-radius:999rpx; border:1rpx solid #ececec; background:#fff; color:#6b6b6b; font-size:22rpx; }
.filter-pill.active{ background:#ff6b35; border-color:#ff6b35; color:#fff; }
.empty-card,.record-card,.trend-card{ background:#fff; border-radius:24rpx; padding:24rpx; box-shadow:0 10rpx 24rpx rgba(44,44,44,0.06); }
.empty-card{ text-align:center; }
.empty-title{ display:block; font-size:30rpx; font-weight:700; color:#2c2c2c; }
.empty-subtitle{ display:block; margin-top:10rpx; font-size:24rpx; line-height:1.7; color:#6b6b6b; }
.primary-btn{ margin-top:18rpx; border-radius:999rpx; font-size:28rpx; background:linear-gradient(135deg,#ff6b35,#ff8c61); color:#fff; }
.list{ display:flex; flex-direction:column; gap:14rpx; }
.record-top{ display:flex; justify-content:space-between; align-items:center; }
.record-main{ flex:1; }
.record-name{ display:block; font-size:30rpx; font-weight:700; color:#2c2c2c; }
.record-time{ display:block; margin-top:6rpx; font-size:22rpx; color:#98a2b3; }
.record-score{ text-align:right; }
.score-value{ display:block; font-size:36rpx; font-weight:800; color:#ff6b35; line-height:1; }
.score-label{ display:block; margin-top:6rpx; font-size:20rpx; color:#8b6d5c; }
.record-issue{ margin-top:10rpx; display:flex; gap:8rpx; align-items:flex-start; }
.issue-label{ font-size:22rpx; color:#8b6d5c; }
.issue-text{ font-size:22rpx; color:#2c2c2c; font-weight:600; }
.record-summary{ display:block; margin-top:10rpx; font-size:23rpx; line-height:1.7; color:#6b6b6b; }
.trend-card{ margin-top:18rpx; background:linear-gradient(160deg,#f3fbf6,#eef8ff); border:1rpx solid #dceef8; }
.trend-title{ display:block; font-size:28rpx; font-weight:700; color:#2c2c2c; }
.trend-desc{ display:block; margin-top:10rpx; font-size:23rpx; line-height:1.7; color:#4e5c67; }
.trend-fix{ display:block; margin-top:10rpx; font-size:23rpx; line-height:1.7; color:#0a7d3f; }
</style>
