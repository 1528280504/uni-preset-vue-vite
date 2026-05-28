<template>
  <view class="page-shell">
    <view class="topbar">
      <view>
        <text class="eyebrow">Personal Rhythm</text>
        <text class="page-title">个人日程管理</text>
      </view>
      <view class="date-card">
        <text class="date-label">今天</text>
        <text class="date-value">{{ todayText }}</text>
      </view>
    </view>

    <view class="daily-command">
      <view class="state-card">
        <view class="module-label-row">
          <text class="module-label">先判断今天</text>
          <text class="editable-badge">可编辑</text>
        </view>

        <view class="state-grid compact">
          <view class="state-group">
            <text class="field-label">能量</text>
            <view class="chip-row">
              <button
                v-for="item in energyOptions"
                :key="item"
                class="chip"
                :class="{ active: dayState.energy === item }"
                @click="dayState.energy = item"
              >
                {{ item }}
              </button>
            </view>
          </view>

          <view class="state-group">
            <text class="field-label">今天需要</text>
            <view class="chip-row">
              <button
                v-for="item in needOptions"
                :key="item"
                class="chip"
                :class="{ active: dayState.need === item }"
                @click="dayState.need = item"
              >
                {{ item }}
              </button>
            </view>
          </view>
        </view>
      </view>

      <view class="focus-advice">
        <view class="module-label-row">
          <text class="module-label">今日建议</text>
          <text class="readonly-badge">自动生成</text>
        </view>
        <text class="advice-title">{{ todayAdvice.title }}</text>
        <text class="advice-desc">{{ todayAdvice.detail }}</text>
      </view>
    </view>

    <view class="workspace">
      <view class="module-nav">
        <text class="nav-title">模块</text>
        <button
          v-for="item in modules"
          :key="item.value"
          class="nav-item"
          :class="{ active: activeView === item.value }"
          @click="setActiveView(item.value)"
        >
          <text class="nav-name">{{ item.label }}</text>
          <text class="nav-desc">{{ item.desc }}</text>
        </button>
      </view>

      <view class="module-stage">
        <view v-if="activeView === 'today'" class="module-panel focus-panel">
          <view class="module-heading">
            <view>
              <text class="module-kicker">Today Plan</text>
              <text class="module-title">今日计划</text>
            </view>
            <view class="heading-meta">
              <text class="progress-number">{{ completedCount }}/{{ blocks.length }}</text>
              <text class="progress-label">已完成</text>
            </view>
          </view>

          <view class="next-card">
            <view>
              <text class="module-label">现在优先看这里</text>
              <text v-if="nextBlock" class="next-title">{{ nextBlock.title }}</text>
              <text v-else class="next-title">今天的计划都已完成</text>
              <text v-if="nextBlock" class="next-desc">{{ nextBlock.start }} - {{ nextBlock.end }} · {{ categoryLabel(nextBlock.category) }}</text>
              <text v-else class="next-desc">可以进入晚间复盘，记录今天值得保留的部分。</text>
            </view>
            <button v-if="nextBlock" class="primary-button compact-action" @click="toggleBlock(nextBlock.id)">标记完成</button>
          </view>

          <view class="quick-template-row">
            <text class="subtle-label">快速套用</text>
            <view class="template-actions">
              <button class="template-pill" @click="applyTemplate('workday')">上班日</button>
              <button class="template-pill" @click="applyTemplate('sport')">运动日</button>
              <button class="template-pill" @click="applyTemplate('lowEnergy')">低能量日</button>
            </view>
          </view>

          <view class="time-list">
            <view class="section-head list-head">
              <text class="section-title">今日时间线</text>
              <text class="section-hint">这是这个页面的主内容</text>
            </view>

            <view v-if="sortedBlocks.length" class="timeline">
              <view
                v-for="block in sortedBlocks"
                :key="block.id"
                class="time-block"
                :class="{ done: block.done }"
              >
                <view class="time-col">
                  <text class="time-start">{{ block.start }}</text>
                  <text class="time-end">{{ block.end }}</text>
                </view>
                <view class="block-content">
                  <view class="block-title-row">
                    <text class="block-title">{{ block.title }}</text>
                    <text class="block-tag">{{ categoryLabel(block.category) }}</text>
                  </view>
                  <text v-if="block.note" class="block-note">{{ block.note }}</text>
                  <view class="block-actions">
                    <button class="line-button small" @click="toggleBlock(block.id)">
                      {{ block.done ? '恢复' : '完成' }}
                    </button>
                    <button class="line-button small" @click="duplicateBlock(block)">复制</button>
                    <button class="line-button small" @click="removeBlock(block.id)">删除</button>
                  </view>
                </view>
              </view>
            </view>

            <view v-else class="empty-panel">
              <text class="empty-title">今天还没有安排</text>
              <text class="empty-desc">先从一个锚点开始：运动、学习、陪猫或安静恢复。</text>
            </view>
          </view>
        </view>

        <view v-if="activeView === 'inbox'" class="module-panel">
          <view class="module-heading">
            <view>
              <text class="module-kicker">Inbox</text>
              <text class="module-title">收件箱</text>
            </view>
            <text class="editable-badge">可编辑</text>
          </view>

          <view class="edit-section">
            <view class="section-head">
              <text class="section-title">先捕捉，不立刻安排</text>
              <text class="section-hint">适合临时想法、待办、灵感</text>
            </view>
            <view class="inbox-add">
              <input
                v-model="inboxDraft"
                class="text-input"
                placeholder="突然想到的事..."
                @confirm="addInboxItem"
              />
              <button class="primary-button compact" @click="addInboxItem">加入</button>
            </view>
          </view>

          <view v-if="inboxItems.length" class="inbox-list">
            <view
              v-for="item in inboxItems"
              :key="item.id"
              class="inbox-item"
            >
              <text class="inbox-title">{{ item.title }}</text>
              <view class="block-actions">
                <button class="line-button small" @click="scheduleInboxItem(item)">安排到今日</button>
                <button class="line-button small" @click="removeInboxItem(item.id)">删除</button>
              </view>
            </view>
          </view>

          <view v-else class="empty-panel">
            <text class="empty-title">收件箱为空</text>
            <text class="empty-desc">这不是问题。收件箱只负责临时保存，不负责制造任务。</text>
          </view>
        </view>

        <view v-if="activeView === 'review'" class="module-panel">
          <view class="module-heading">
            <view>
              <text class="module-kicker">Review</text>
              <text class="module-title">晚间复盘</text>
            </view>
            <text class="editable-badge">可编辑</text>
          </view>

          <view class="review-grid">
            <view class="review-card">
              <text class="field-label">今天什么值得保留？</text>
              <textarea v-model="review.keep" class="text-area large" maxlength="160" placeholder="例如：运动后的状态很好，值得继续放在晚上。" />
            </view>
            <view class="review-card">
              <text class="field-label">明天要减少什么摩擦？</text>
              <textarea v-model="review.adjust" class="text-area large" maxlength="160" placeholder="例如：运动装备提前放好，不要临时找。" />
            </view>
            <view class="review-card">
              <text class="field-label">明天最重要的一件事？</text>
              <textarea v-model="review.oneThing" class="text-area large" maxlength="160" placeholder="只写一件，不写愿望清单。" />
            </view>
          </view>
        </view>

        <view v-if="activeView === 'structure'" class="module-panel">
          <view class="module-heading">
            <view>
              <text class="module-kicker">Structure</text>
              <text class="module-title">结构统计</text>
            </view>
            <text class="mixed-badge">部分可编辑</text>
          </view>

          <view class="stats-grid">
            <view class="stat-card">
              <text class="stat-number">{{ completedCount }}/{{ blocks.length }}</text>
              <text class="stat-label">今日完成</text>
            </view>
            <view class="stat-card">
              <text class="stat-number">{{ plannedHours }}</text>
              <text class="stat-label">已安排小时</text>
            </view>
          </view>

          <view class="edit-section">
            <view class="section-head">
              <text class="section-title">本周主题</text>
              <text class="section-hint">可编辑</text>
            </view>
            <textarea
              v-model="weeklyTheme"
              class="text-area large"
              maxlength="160"
              placeholder="例如：前端 + AI 学习、保持运动频率、减少无意识刷手机"
            />
          </view>

          <view class="balance-list">
            <view
              v-for="item in categoryStats"
              :key="item.value"
              class="balance-item"
            >
              <view class="balance-head">
                <text>{{ item.label }}</text>
                <text>{{ item.count }} 个</text>
              </view>
              <view class="bar-track">
                <view class="bar-fill" :style="{ width: item.width }"></view>
              </view>
            </view>
          </view>

          <view class="principles">
            <text class="section-title">当前产品取舍</text>
            <text class="principle">保留：收件箱、时间块、每日计划、专注锚点、复盘。</text>
            <text class="principle">弱化：复杂标签、过度统计、黑箱自动排程、社交协作。</text>
            <text class="principle">面向你：给运动、学习、宠物和发呆留出合法位置。</text>
          </view>
        </view>
      </view>

      <view class="summary-panel">
        <view v-if="activeView === 'today'" class="summary-card composer-card">
          <view class="module-label-row">
            <text class="summary-label">添加时间块</text>
            <text class="editable-badge">可编辑</text>
          </view>

          <view class="add-form">
            <input v-model="draft.title" class="text-input title-input" placeholder="要安排什么？" />
            <view class="time-row side-time-row">
              <input v-model="draft.start" class="text-input" placeholder="开始 19:30" />
              <input v-model="draft.end" class="text-input" placeholder="结束 20:30" />
            </view>
            <view class="category-row">
              <button
                v-for="item in categories"
                :key="item.value"
                class="category-chip"
                :class="{ active: draft.category === item.value }"
                @click="draft.category = item.value"
              >
                {{ item.label }}
              </button>
            </view>
            <textarea
              v-model="draft.note"
              class="text-area"
              maxlength="160"
              placeholder="做到什么程度就算完成？"
            />
            <button class="primary-button" @click="addBlock">加入今日计划</button>
          </view>
        </view>

        <view class="summary-card dark">
          <text class="summary-label">当前重点</text>
          <text class="summary-title">{{ currentModule.label }}</text>
          <text class="summary-desc">{{ currentModule.desc }}</text>
        </view>

        <view class="summary-card">
          <text class="summary-label">今日概览</text>
          <view class="summary-row">
            <text>状态</text>
            <text>{{ dayState.energy }}能量 / 需要{{ dayState.need }}</text>
          </view>
          <view class="summary-row">
            <text>时间块</text>
            <text>{{ blocks.length }} 个</text>
          </view>
          <view class="summary-row">
            <text>收件箱</text>
            <text>{{ inboxItems.length }} 条</text>
          </view>
          <view class="summary-row">
            <text>计划时长</text>
            <text>{{ plannedHours }} 小时</text>
          </view>
        </view>

        <view class="summary-card">
          <text class="summary-label">编辑提示</text>
          <text class="summary-text">黑色实心按钮通常是主要操作。</text>
          <text class="summary-text">带边框的输入框和文本框可以直接编辑。</text>
          <text class="summary-text">模块切换不会丢失内容，数据会保存在本地浏览器。</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, onMounted, reactive, ref, watch } from 'vue'

const STORAGE_KEY = 'personal-rhythm-planner-v2'

const modules = [
  { value: 'today', label: '今日计划', desc: '安排今天真正要发生的时间块' },
  { value: 'inbox', label: '收件箱', desc: '临时捕捉想法，不打断当前节奏' },
  { value: 'review', label: '晚间复盘', desc: '用三个问题结束一天' },
  { value: 'structure', label: '结构统计', desc: '查看时间分布和本周主题' }
]

const categories = [
  { value: 'work', label: '工作' },
  { value: 'sport', label: '运动' },
  { value: 'learn', label: '学习' },
  { value: 'pet', label: '宠物' },
  { value: 'quiet', label: '安静' },
  { value: 'life', label: '生活' }
]

const activeView = ref('today')
const energyOptions = ['低', '中', '高']
const needOptions = ['清晰', '兴奋', '恢复', '推进']

const dayState = reactive({
  energy: '中',
  need: '清晰'
})

const weeklyTheme = ref('前端 + AI 稳定推进；保持运动；给自己留出安静时间。')
const inboxDraft = ref('')
const inboxItems = ref([
  { id: 1, title: '整理 AI Bug 分析助手下一版想法' },
  { id: 2, title: '找一个晚上去公园散步' }
])

const blocks = ref([
  {
    id: 101,
    title: '上班：处理必要任务',
    start: '09:30',
    end: '18:00',
    category: 'work',
    note: '目标是稳定完成，不让工作侵占晚上。',
    done: false
  },
  {
    id: 102,
    title: '羽毛球 / 健身',
    start: '19:30',
    end: '21:00',
    category: 'sport',
    note: '追求节奏感和酣畅感，不只看输赢。',
    done: false
  },
  {
    id: 103,
    title: '前端 + AI 学习',
    start: '21:30',
    end: '22:10',
    category: 'learn',
    note: '只完成一个小概念或一个小改动。',
    done: false
  },
  {
    id: 104,
    title: '陪猫 / 放空',
    start: '22:20',
    end: '22:50',
    category: 'pet',
    note: '不把休息当成低效率。',
    done: false
  }
])

const draft = reactive({
  title: '',
  start: '',
  end: '',
  category: 'life',
  note: ''
})

const review = reactive({
  keep: '',
  adjust: '',
  oneThing: ''
})

const todayText = computed(() => {
  const date = new Date()
  return `${date.getMonth() + 1}月${date.getDate()}日`
})

const currentModule = computed(() => {
  return modules.find((item) => item.value === activeView.value) || modules[0]
})

const sortedBlocks = computed(() => {
  return [...blocks.value].sort((a, b) => a.start.localeCompare(b.start))
})

const nextBlock = computed(() => {
  return sortedBlocks.value.find((item) => !item.done)
})

const completedCount = computed(() => blocks.value.filter((item) => item.done).length)

const plannedHours = computed(() => {
  const totalMinutes = blocks.value.reduce((sum, item) => sum + getDuration(item), 0)
  return (totalMinutes / 60).toFixed(1)
})

const categoryStats = computed(() => {
  const total = Math.max(blocks.value.length, 1)
  return categories.map((item) => {
    const count = blocks.value.filter((block) => block.category === item.value).length
    return {
      ...item,
      count,
      width: `${Math.round((count / total) * 100)}%`
    }
  }).filter((item) => item.count > 0)
})

const todayAdvice = computed(() => {
  if (dayState.energy === '低') {
    return {
      title: '减少战线，保留锚点',
      detail: '今天不适合堆满任务。保留一个必要工作、一个恢复动作、一个低门槛学习即可。'
    }
  }

  if (dayState.need === '兴奋') {
    return {
      title: '把运动放在黄金时间',
      detail: '你需要被调动起来。今天优先安排羽毛球、健身或高强度练习，再接一个短学习块。'
    }
  }

  if (dayState.need === '推进') {
    return {
      title: '只推进一个作品切面',
      detail: '不要同时改很多方向。选一个 AI 小项目功能，做出可见变化。'
    }
  }

  return {
    title: '用时间块换回方向感',
    detail: '今天的重点不是做很多事，而是让工作、运动、学习和恢复各自有位置。'
  }
})

const setActiveView = (value) => {
  activeView.value = value
}

const addBlock = () => {
  if (!draft.title.trim()) {
    showToast('先写要安排什么')
    return
  }

  blocks.value.push({
    id: Date.now(),
    title: draft.title.trim(),
    start: normalizeTime(draft.start) || '20:00',
    end: normalizeTime(draft.end) || '21:00',
    category: draft.category,
    note: draft.note.trim(),
    done: false
  })

  draft.title = ''
  draft.start = ''
  draft.end = ''
  draft.category = 'life'
  draft.note = ''
}

const addInboxItem = () => {
  const title = inboxDraft.value.trim()
  if (!title) return
  inboxItems.value.unshift({
    id: Date.now(),
    title
  })
  inboxDraft.value = ''
}

const scheduleInboxItem = (item) => {
  draft.title = item.title
  draft.category = 'life'
  activeView.value = 'today'
  removeInboxItem(item.id)
}

const removeInboxItem = (id) => {
  inboxItems.value = inboxItems.value.filter((item) => item.id !== id)
}

const toggleBlock = (id) => {
  const target = blocks.value.find((item) => item.id === id)
  if (target) target.done = !target.done
}

const duplicateBlock = (block) => {
  blocks.value.push({
    ...block,
    id: Date.now(),
    done: false
  })
}

const removeBlock = (id) => {
  blocks.value = blocks.value.filter((item) => item.id !== id)
}

const applyTemplate = (type) => {
  const templates = {
    workday: [
      ['上班：处理必要任务', '09:30', '18:00', 'work', '稳定完成，不把情绪交给工作量。'],
      ['运动：羽毛球 / 健身', '19:30', '21:00', 'sport', '用身体把状态拉回来。'],
      ['前端 + AI 学习', '21:30', '22:10', 'learn', '只学一个小节，留下笔记。'],
      ['陪猫和放空', '22:20', '22:50', 'pet', '允许自己不产出。']
    ],
    sport: [
      ['白天必要事务', '10:00', '17:30', 'work', '只处理关键事项。'],
      ['运动前补能和热身', '18:30', '19:00', 'life', '避免匆忙进入运动。'],
      ['羽毛球高质量训练', '19:00', '21:00', 'sport', '关注节奏、网前和变化。'],
      ['拉伸和复盘', '21:20', '21:50', 'quiet', '记录一个打得好的球。']
    ],
    lowEnergy: [
      ['最低限度工作', '10:00', '17:30', 'work', '只守住必须完成的事。'],
      ['散步或轻量拉伸', '19:30', '20:00', 'sport', '不追求强度，只恢复流动。'],
      ['低门槛阅读 / 视频课', '20:30', '21:00', 'learn', '只输入，不强迫输出。'],
      ['提前休息', '22:00', '22:30', 'quiet', '恢复本身就是计划的一部分。']
    ]
  }

  blocks.value = templates[type].map((item, index) => ({
    id: Date.now() + index,
    title: item[0],
    start: item[1],
    end: item[2],
    category: item[3],
    note: item[4],
    done: false
  }))
}

const categoryLabel = (value) => {
  return categories.find((item) => item.value === value)?.label || '生活'
}

const getDuration = (item) => {
  const start = timeToMinutes(item.start)
  const end = timeToMinutes(item.end)
  if (end <= start) return 0
  return end - start
}

const timeToMinutes = (time) => {
  const [hour, minute] = time.split(':').map((value) => Number(value))
  if (Number.isNaN(hour) || Number.isNaN(minute)) return 0
  return hour * 60 + minute
}

const normalizeTime = (value) => {
  const match = value.trim().match(/^(\d{1,2}):?(\d{2})$/)
  if (!match) return ''
  const hour = Math.min(Number(match[1]), 23).toString().padStart(2, '0')
  const minute = Math.min(Number(match[2]), 59).toString().padStart(2, '0')
  return `${hour}:${minute}`
}

const showToast = (title) => {
  uni.showToast({
    title,
    icon: 'none'
  })
}

const saveState = () => {
  uni.setStorageSync(STORAGE_KEY, {
    activeView: activeView.value,
    dayState: { ...dayState },
    weeklyTheme: weeklyTheme.value,
    inboxItems: inboxItems.value,
    blocks: blocks.value,
    review: { ...review }
  })
}

const loadState = () => {
  const saved = uni.getStorageSync(STORAGE_KEY)
  if (!saved) return
  activeView.value = saved.activeView || activeView.value
  Object.assign(dayState, saved.dayState || {})
  weeklyTheme.value = saved.weeklyTheme || weeklyTheme.value
  inboxItems.value = saved.inboxItems || inboxItems.value
  blocks.value = saved.blocks || blocks.value
  Object.assign(review, saved.review || {})
}

onMounted(loadState)

watch(
  [activeView, blocks, inboxItems, weeklyTheme, () => dayState.energy, () => dayState.need, () => review.keep, () => review.adjust, () => review.oneThing],
  saveState,
  { deep: true }
)
</script>

<style scoped>
.page-shell {
  min-height: 100vh;
  box-sizing: border-box;
  padding: 40rpx;
  color: #111111;
  background:
    linear-gradient(rgba(0, 0, 0, 0.035) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 0, 0, 0.035) 1px, transparent 1px),
    #f6f4ee;
  background-size: 48rpx 48rpx;
}

.topbar,
.daily-command,
.workspace {
  max-width: 1480rpx;
  margin: 0 auto;
}

.topbar {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24rpx;
  margin-bottom: 28rpx;
}

.eyebrow,
.module-kicker,
.module-label,
.summary-label {
  display: block;
  margin-bottom: 12rpx;
  color: #555555;
  font-size: 21rpx;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.page-title {
  display: block;
  color: #111111;
  font-size: 56rpx;
  font-weight: 900;
  line-height: 1.1;
}

.date-card,
.state-card,
.focus-advice,
.module-nav,
.module-panel,
.summary-card,
.edit-section,
.next-card,
.time-block,
.inbox-item,
.review-card,
.stat-card,
.empty-panel {
  border: 2rpx solid #111111;
  background: #fffefa;
  box-shadow: 6rpx 6rpx 0 #111111;
}

.date-card {
  min-width: 160rpx;
  padding: 20rpx 24rpx;
  text-align: right;
}

.date-label,
.date-value {
  display: block;
}

.date-label {
  color: #666666;
  font-size: 22rpx;
}

.date-value {
  margin-top: 8rpx;
  font-size: 34rpx;
  font-weight: 850;
}

.daily-command {
  display: grid;
  grid-template-columns: 0.95fr 1.05fr;
  gap: 28rpx;
  margin-bottom: 28rpx;
}

.state-card,
.focus-advice {
  padding: 28rpx;
}

.hero-title {
  display: block;
  margin-bottom: 18rpx;
  font-size: 48rpx;
  font-weight: 900;
  line-height: 1.15;
}

.hero-desc,
.advice-desc,
.summary-desc,
.summary-text,
.empty-desc,
.principle {
  display: block;
  color: #333333;
  font-size: 25rpx;
  line-height: 1.7;
}

.module-label-row,
.module-heading,
.section-head,
.block-title-row,
.balance-head,
.summary-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20rpx;
}

.readonly-badge,
.editable-badge,
.mixed-badge {
  display: inline-flex;
  border: 2rpx solid #111111;
  padding: 6rpx 14rpx;
  color: #111111;
  font-size: 20rpx;
  font-weight: 800;
  white-space: nowrap;
}

.editable-badge {
  background: #111111;
  color: #ffffff;
}

.advice-title {
  display: block;
  margin: 8rpx 0 14rpx;
  font-size: 36rpx;
  font-weight: 850;
  line-height: 1.25;
}

.state-grid.compact {
  margin-top: 18rpx;
}

.focus-panel {
  padding: 34rpx;
}

.heading-meta {
  min-width: 150rpx;
  text-align: right;
}

.progress-number,
.progress-label {
  display: block;
}

.progress-number {
  font-size: 42rpx;
  font-weight: 950;
  line-height: 1;
}

.progress-label {
  margin-top: 8rpx;
  color: #666666;
  font-size: 21rpx;
}

.next-card {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 24rpx;
  margin-bottom: 24rpx;
  padding: 28rpx;
  box-shadow: none;
}

.next-title,
.next-desc {
  display: block;
}

.next-title {
  margin-bottom: 10rpx;
  font-size: 36rpx;
  font-weight: 900;
  line-height: 1.25;
}

.next-desc {
  color: #444444;
  font-size: 24rpx;
  line-height: 1.5;
}

.quick-template-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18rpx;
  margin-bottom: 30rpx;
  padding-bottom: 24rpx;
  border-bottom: 2rpx solid #111111;
}

.subtle-label {
  color: #666666;
  font-size: 22rpx;
  white-space: nowrap;
}

.template-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 12rpx;
}

.template-pill {
  min-height: 50rpx;
  padding: 0 18rpx;
  border: 2rpx solid #111111;
  background: #ffffff;
  color: #111111;
  font-size: 21rpx;
  line-height: 50rpx;
}

.workspace {
  display: grid;
  grid-template-columns: 280rpx minmax(0, 1fr) 390rpx;
  gap: 28rpx;
  align-items: start;
}

.module-nav,
.module-panel,
.summary-card {
  padding: 26rpx;
}

.nav-title {
  display: block;
  margin-bottom: 18rpx;
  font-size: 30rpx;
  font-weight: 900;
}

button {
  margin: 0;
  border-radius: 0;
}

button::after {
  border: none;
}

.nav-item {
  display: block;
  width: 100%;
  margin-bottom: 14rpx;
  padding: 20rpx;
  border: 2rpx solid #111111;
  background: transparent;
  color: #111111;
  text-align: left;
}

.nav-item.active {
  background: #111111;
  color: #ffffff;
}

.nav-name,
.nav-desc {
  display: block;
}

.nav-name {
  font-size: 27rpx;
  font-weight: 850;
  line-height: 1.25;
}

.nav-desc {
  margin-top: 8rpx;
  font-size: 21rpx;
  line-height: 1.5;
  opacity: 0.78;
}

.module-panel {
  min-height: 720rpx;
}

.module-heading {
  margin-bottom: 28rpx;
  padding-bottom: 22rpx;
  border-bottom: 3rpx solid #111111;
}

.module-title {
  display: block;
  font-size: 42rpx;
  font-weight: 900;
  line-height: 1.15;
}

.edit-section {
  margin-bottom: 24rpx;
  padding: 24rpx;
  box-shadow: none;
}

.section-title {
  display: block;
  font-size: 29rpx;
  font-weight: 850;
  line-height: 1.25;
}

.section-hint {
  color: #666666;
  font-size: 21rpx;
  line-height: 1.5;
  text-align: right;
}

.state-grid,
.template-grid,
.stats-grid,
.review-grid {
  display: grid;
  gap: 18rpx;
}

.state-grid {
  grid-template-columns: 1fr 1fr;
  margin-top: 22rpx;
}

.template-grid {
  grid-template-columns: repeat(3, 1fr);
  margin-top: 22rpx;
}

.field-label {
  display: block;
  margin-bottom: 12rpx;
  font-size: 24rpx;
  font-weight: 850;
}

.chip-row,
.category-row,
.block-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12rpx;
}

.chip,
.category-chip,
.line-button {
  min-height: 56rpx;
  padding: 0 20rpx;
  border: 2rpx solid #111111;
  background: #ffffff;
  color: #111111;
  font-size: 23rpx;
  line-height: 56rpx;
}

.chip.active,
.category-chip.active {
  background: #111111;
  color: #ffffff;
}

.template-card {
  min-height: 150rpx;
  padding: 22rpx;
  border: 2rpx solid #111111;
  background: #ffffff;
  color: #111111;
  text-align: left;
}

.template-title,
.template-desc {
  display: block;
}

.template-title {
  font-size: 27rpx;
  font-weight: 850;
}

.template-desc {
  margin-top: 10rpx;
  color: #444444;
  font-size: 22rpx;
  line-height: 1.5;
}

.add-form {
  margin-top: 22rpx;
}

.text-input,
.text-area {
  width: 100%;
  box-sizing: border-box;
  border: 2rpx solid #111111;
  background: #ffffff;
  color: #111111;
  font-size: 25rpx;
}

.text-input {
  height: 66rpx;
  padding: 0 18rpx;
}

.title-input,
.time-row,
.category-row,
.text-area {
  margin-bottom: 16rpx;
}

.time-row,
.inbox-add {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14rpx;
}

.text-area {
  height: 120rpx;
  padding: 18rpx;
  line-height: 1.55;
}

.text-area.large {
  height: 170rpx;
}

.primary-button {
  width: 100%;
  min-height: 68rpx;
  border: 2rpx solid #111111;
  background: #111111;
  color: #ffffff;
  font-size: 25rpx;
  font-weight: 850;
  line-height: 68rpx;
}

.primary-button.compact {
  min-width: 150rpx;
}

.primary-button.compact-action {
  width: auto;
  min-width: 170rpx;
  padding: 0 24rpx;
  white-space: nowrap;
}

.list-head {
  margin: 8rpx 0 18rpx;
}

.timeline,
.inbox-list,
.balance-list,
.principles {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.time-block {
  display: grid;
  grid-template-columns: 130rpx 1fr;
  gap: 22rpx;
  padding: 24rpx;
  box-shadow: none;
}

.time-block.done {
  opacity: 0.55;
}

.time-col {
  border-right: 2rpx solid #111111;
  padding-right: 18rpx;
}

.time-start,
.time-end {
  display: block;
  font-family: 'Courier New', monospace;
  font-weight: 850;
}

.time-start {
  font-size: 30rpx;
}

.time-end {
  margin-top: 8rpx;
  color: #666666;
  font-size: 22rpx;
}

.block-title {
  display: block;
  font-size: 31rpx;
  font-weight: 900;
  line-height: 1.3;
}

.block-tag {
  display: inline-flex;
  border: 2rpx solid #111111;
  padding: 6rpx 14rpx;
  font-size: 21rpx;
  white-space: nowrap;
}

.block-note {
  display: block;
  margin: 14rpx 0 18rpx;
  color: #444444;
  font-size: 24rpx;
  line-height: 1.65;
}

.line-button.small {
  min-height: 46rpx;
  padding: 0 16rpx;
  font-size: 21rpx;
  line-height: 46rpx;
}

.empty-panel {
  padding: 34rpx;
  box-shadow: none;
}

.empty-title {
  display: block;
  margin-bottom: 10rpx;
  font-size: 31rpx;
  font-weight: 850;
}

.inbox-add {
  grid-template-columns: 1fr 160rpx;
  margin-top: 22rpx;
}

.inbox-item {
  padding: 24rpx;
  box-shadow: none;
}

.inbox-title {
  display: block;
  margin-bottom: 18rpx;
  font-size: 28rpx;
  font-weight: 800;
  line-height: 1.45;
}

.review-grid {
  grid-template-columns: 1fr;
}

.review-card {
  padding: 24rpx;
  box-shadow: none;
}

.stats-grid {
  grid-template-columns: 1fr 1fr;
  margin-bottom: 24rpx;
}

.stat-card {
  padding: 26rpx;
  box-shadow: none;
}

.stat-number {
  display: block;
  font-size: 46rpx;
  font-weight: 950;
}

.stat-label {
  display: block;
  margin-top: 8rpx;
  color: #666666;
  font-size: 22rpx;
}

.balance-item {
  border: 2rpx solid #111111;
  padding: 20rpx;
  background: #ffffff;
}

.balance-head {
  margin-bottom: 10rpx;
  font-size: 24rpx;
  font-weight: 800;
}

.bar-track {
  height: 14rpx;
  background: #e6e2d8;
}

.bar-fill {
  height: 100%;
  background: #111111;
}

.principles {
  margin-top: 24rpx;
}

.principle {
  border-top: 2rpx solid #111111;
  padding-top: 14rpx;
}

.summary-panel {
  display: flex;
  flex-direction: column;
  gap: 22rpx;
  position: sticky;
  top: 24rpx;
}

.composer-card {
  background: #ffffff;
}

.composer-card .add-form {
  margin-top: 12rpx;
}

.side-time-row {
  grid-template-columns: 1fr;
}

.summary-card.dark {
  background: #111111;
  color: #ffffff;
}

.summary-card.dark .summary-label,
.summary-card.dark .summary-desc {
  color: rgba(255, 255, 255, 0.78);
}

.summary-title {
  display: block;
  margin-bottom: 12rpx;
  font-size: 34rpx;
  font-weight: 900;
  line-height: 1.2;
}

.summary-row {
  border-top: 2rpx solid #111111;
  padding: 14rpx 0;
  font-size: 23rpx;
  line-height: 1.5;
}

.summary-text {
  border-top: 2rpx solid #111111;
  padding-top: 14rpx;
  margin-top: 14rpx;
}

@media (max-width: 1120px) {
  .daily-command,
  .workspace {
    grid-template-columns: 1fr;
  }

  .module-nav {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 12rpx;
  }

  .nav-title {
    grid-column: 1 / -1;
  }

  .nav-item {
    margin-bottom: 0;
  }

  .summary-panel {
    display: none;
  }
}

@media (max-width: 720px) {
  .page-shell {
    padding: 24rpx;
  }

  .topbar,
  .module-heading,
  .section-head,
  .next-card,
  .quick-template-row {
    flex-direction: column;
  }

  .page-title {
    font-size: 46rpx;
  }

  .hero-title {
    font-size: 40rpx;
  }

  .module-nav,
  .daily-command,
  .state-grid,
  .template-grid,
  .stats-grid,
  .time-row,
  .inbox-add {
    grid-template-columns: 1fr;
  }

  .time-block {
    grid-template-columns: 1fr;
  }

  .time-col {
    border-right: none;
    border-bottom: 2rpx solid #111111;
    padding-right: 0;
    padding-bottom: 14rpx;
  }

  .section-hint {
    text-align: left;
  }

  .heading-meta {
    text-align: left;
  }

  .template-actions {
    justify-content: flex-start;
  }

  .primary-button.compact-action {
    width: 100%;
  }
}
</style>
