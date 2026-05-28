<template>
  <view class="page">
    <view class="hero">
      <text class="hero-title">动作库</text>
      <text class="hero-subtitle">自由选择动作，随时开练</text>
    </view>

    <scroll-view class="filter-row" scroll-x>
      <view
        v-for="item in filters"
        :key="item.value"
        class="filter-pill"
        :class="{ active: activeFilter === item.value }"
        @click="activeFilter = item.value"
      >
        {{ item.label }}
      </view>
    </scroll-view>

    <view class="list">
      <view
        v-for="item in filteredActions"
        :key="item.id"
        class="action-card"
        @click="goDetail(item.id)"
      >
        <text class="action-icon">{{ item.icon }}</text>
        <view class="action-main">
          <text class="action-name">{{ item.name }}</text>
          <view class="meta-row">
            <text class="badge">{{ item.category }}</text>
            <text class="meta">{{ item.level }}</text>
            <text class="meta">{{ item.duration }}</text>
          </view>
          <text class="action-sets">{{ item.sets }}</text>
        </view>
        <text class="arrow">›</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import { fitnessActions } from '@/utils/fitness/actions'

const activeFilter = ref('all')
const filters = [
  { label: '全部', value: 'all' },
  { label: '上肢', value: '上肢' },
  { label: '下肢', value: '下肢' },
  { label: '核心', value: '核心' }
]

const filteredActions = computed(() => {
  if (activeFilter.value === 'all') return fitnessActions
  return fitnessActions.filter(item => item.category === activeFilter.value)
})

const goDetail = (id) => {
  uni.navigateTo({
    url: `/pages/action-detail/index?id=${id}`
  })
}
</script>

<style scoped>
.page { min-height: 100vh; background:#fefcf8; padding: 28rpx; }
.hero { padding: 12rpx 0 20rpx; }
.hero-title { display:block; font-size: 42rpx; font-weight: 800; color:#2c2c2c; }
.hero-subtitle { display:block; margin-top: 10rpx; font-size: 26rpx; color:#6b6b6b; }
.filter-row { white-space: nowrap; margin-bottom: 20rpx; }
.filter-pill {
  display:inline-block;
  margin-right:12rpx;
  padding:10rpx 20rpx;
  border-radius:999rpx;
  background:#fff;
  color:#6b6b6b;
  border:1rpx solid #ececec;
  font-size:24rpx;
}
.filter-pill.active {
  background:#ff6b35;
  color:#fff;
  border-color:#ff6b35;
}
.list { display:flex; flex-direction:column; gap: 18rpx; }
.action-card {
  background:#fff;
  border-radius:24rpx;
  padding:22rpx;
  box-shadow:0 10rpx 24rpx rgba(44,44,44,0.06);
  display:flex;
  gap:16rpx;
  align-items:center;
}
.action-icon{
  width:72rpx;
  height:72rpx;
  border-radius:16rpx;
  background:#fff4e6;
  text-align:center;
  line-height:72rpx;
  font-size:42rpx;
}
.action-main{ flex:1; min-width:0; }
.action-name { display:block; font-size:30rpx; font-weight:700; color:#2c2c2c; }
.meta-row { display:flex; flex-wrap:wrap; gap:10rpx; margin-top:8rpx; align-items:center; }
.badge{
  padding:6rpx 12rpx;
  border-radius:999rpx;
  background:#fff7ef;
  color:#9a5b3e;
  font-size:20rpx;
}
.meta{ font-size:22rpx; color:#8b6d5c; }
.action-sets{ display:block; margin-top:8rpx; font-size:22rpx; color:#6b6b6b; }
.arrow{ font-size:34rpx; color:#8b6d5c; }
</style>
