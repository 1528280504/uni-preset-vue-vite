<template>
  <view class="container">
    <view class="hero">
      <text class="eyebrow">LIGHTWEIGHT AGENT 01</text>
      <text class="title">AI Bug 分析助手</text>
      <text class="subtitle">输入现象、日志和代码片段，得到原因排序、验证步骤与最小修复建议</text>
    </view>

    <view class="notice-card">
      <text class="notice-title">当前版本说明</text>
      <text class="notice-text">这是演示版 V2。当前沿用项目现有方式由前端直接调用 OpenAI，并加入了轻量工具调用、历史记录和继续追问能力，仅适合学习和作品演示，不适合作为生产方案。</text>
    </view>

    <view class="history-card">
      <view class="history-head">
        <text class="history-title">历史记录</text>
        <button class="tiny-btn" :disabled="!historyRecords.length" @click="clearHistory">清空</button>
      </view>
      <view v-if="historyRecords.length" class="history-list">
        <view
          v-for="item in historyRecords"
          :key="item.id"
          class="history-item"
          @click="loadHistoryRecord(item.id)"
        >
          <view class="history-main">
            <text class="history-name">{{ item.issueTitle || '未命名问题' }}</text>
            <text class="history-meta">{{ formatDate(item.createdAt) }} · {{ severityLabelMap[item.result?.severity || 'medium'] }}</text>
          </view>
          <text class="history-arrow">查看</text>
        </view>
      </view>
      <text v-else class="empty-text">暂无历史记录，第一次分析后会自动保存。</text>
    </view>

    <view class="form-card">
      <view class="field">
        <text class="label">问题标题</text>
        <input v-model="form.issueTitle" class="input" placeholder="例如：登录后偶发 401 并跳回登录页" />
      </view>

      <view class="field">
        <text class="label">技术栈</text>
        <input v-model="form.stack" class="input" placeholder="例如：Vue 3 + TypeScript + Vite + Node.js" />
      </view>

      <view class="field">
        <text class="label">问题现象</text>
        <textarea v-model="form.symptom" class="textarea medium" placeholder="描述当前实际表现、出现频率和触发条件" />
      </view>

      <view class="field">
        <view class="field-head">
          <text class="label">报错日志</text>
          <button class="tiny-btn" :disabled="loading" @click="openFilePicker('errorLog')">导入日志文件</button>
        </view>
        <textarea v-model="form.errorLog" class="textarea medium" placeholder="粘贴控制台错误、接口报错或堆栈信息" />
      </view>

      <view class="field">
        <view class="field-head">
          <text class="label">相关代码片段</text>
          <button class="tiny-btn" :disabled="loading" @click="openFilePicker('codeSnippet')">导入代码文件</button>
        </view>
        <textarea v-model="form.codeSnippet" class="textarea large" placeholder="粘贴最相关的代码，不要整库全贴" />
      </view>

      <view v-if="uploadedFiles.length" class="upload-list">
        <view v-for="item in uploadedFiles" :key="item.field" class="upload-item">
          <text class="upload-name">{{ item.label }}：{{ item.name }}</text>
          <button class="link-btn" @click="removeUploadedFile(item.field)">移除</button>
        </view>
      </view>

      <view class="field">
        <text class="label">预期行为</text>
        <textarea v-model="form.expectedBehavior" class="textarea small" placeholder="例如：登录成功后应停留在 dashboard 页面" />
      </view>

      <view class="field">
        <text class="label">已尝试内容</text>
        <textarea v-model="form.triedSteps" class="textarea small" placeholder="例如：检查 token、检查路由守卫、添加可选链" />
      </view>

      <view class="actions">
        <button class="primary-btn" :disabled="loading || !canSubmit" @click="analyzeBug">
          {{ loading ? '分析中...' : '开始分析' }}
        </button>
        <button class="ghost-btn" :disabled="loading" @click="fillDemo">填入示例</button>
        <button class="ghost-btn" :disabled="loading" @click="resetForm">清空</button>
      </view>

      <input
        v-if="isH5"
        ref="fileInputRef"
        class="hidden-file-input"
        type="file"
        accept=".txt,.log,.json,.js,.ts,.vue,.jsx,.tsx,.md,.yaml,.yml"
        @change="handleFilePicked"
      />
    </view>

    <view v-if="loading" class="status-card">
      <view class="spinner"></view>
      <text class="status-title">AI 正在分析问题</text>
      <text class="status-text">它会先做信号提取、范围判断和排查清单，再生成结构化结果。</text>
    </view>

    <view v-if="error" class="error-card">
      <text class="error-title">分析失败</text>
      <text class="error-text">{{ error }}</text>
    </view>

    <view v-if="result" class="result-stack">
      <view class="summary-card">
        <view class="summary-head">
          <text class="summary-title">分析总结</text>
          <text class="severity" :class="`severity-${result.severity}`">{{ severityLabelMap[result.severity] }}</text>
        </view>
        <text class="summary-text">{{ result.summary }}</text>
        <view v-if="result.meta?.usedTools?.length" class="tool-chips">
          <text class="tool-chip" v-for="tool in result.meta.usedTools" :key="tool">{{ tool }}</text>
        </view>
      </view>

      <view class="panel">
        <text class="panel-title">原因排序</text>
        <view v-if="result.causes.length" class="list">
          <view v-for="(cause, index) in result.causes" :key="index" class="list-item">
            <view class="list-head">
              <text class="rank">#{{ index + 1 }}</text>
              <text class="item-title">{{ cause.title }}</text>
              <text class="probability">{{ formatProbability(cause.probability) }}</text>
            </view>
            <text class="item-body">{{ cause.reasoning }}</text>
          </view>
        </view>
        <text v-else class="empty-text">暂无原因排序</text>
      </view>

      <view class="panel">
        <text class="panel-title">验证步骤</text>
        <view v-if="result.checks.length" class="list">
          <view v-for="(check, index) in result.checks" :key="index" class="list-item">
            <text class="item-title">{{ index + 1 }}. {{ check.step }}</text>
            <text class="item-body">预期结果：{{ check.expected }}</text>
          </view>
        </view>
        <text v-else class="empty-text">暂无验证步骤</text>
      </view>

      <view class="panel">
        <text class="panel-title">修复建议</text>
        <view v-if="result.fixes.length" class="list">
          <view v-for="(fix, index) in result.fixes" :key="index" class="list-item">
            <text class="item-title">{{ index + 1 }}. {{ fix.title }}</text>
            <text class="item-body">{{ fix.description }}</text>
            <text v-if="fix.tradeoff" class="tradeoff">代价 / 风险：{{ fix.tradeoff }}</text>
          </view>
        </view>
        <text v-else class="empty-text">暂无修复建议</text>
      </view>

      <view class="panel">
        <text class="panel-title">风险提醒</text>
        <view v-if="result.risks.length" class="chips">
          <text v-for="(risk, index) in result.risks" :key="index" class="chip">{{ risk }}</text>
        </view>
        <text v-else class="empty-text">暂无风险提醒</text>
      </view>

      <view class="panel">
        <text class="panel-title">继续追问</text>
        <textarea
          v-model="followUpQuestion"
          class="textarea small"
          placeholder="例如：如果问题真的来自 token 过期，我应该先验证哪一段逻辑？"
        />
        <view class="actions compact">
          <button class="primary-btn" :disabled="loadingFollowUp || !followUpQuestion.trim()" @click="askFollowUp">
            {{ loadingFollowUp ? '追问中...' : '继续追问' }}
          </button>
        </view>

        <view v-if="followUps.length" class="follow-up-list">
          <view v-for="item in followUps" :key="item.id" class="follow-up-item">
            <text class="follow-up-question">问：{{ item.question }}</text>
            <text class="follow-up-answer">答：{{ item.answer }}</text>
            <text class="follow-up-next">下一步：{{ item.nextStep }}</text>
            <text class="follow-up-caution">注意：{{ item.caution }}</text>
            <view v-if="item.meta?.usedTools?.length" class="tool-chips">
              <text class="tool-chip" v-for="tool in item.meta.usedTools" :key="tool">{{ tool }}</text>
            </view>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, reactive, ref } from 'vue'
import { analyzeBugFollowUpWithAI, analyzeBugWithAI } from '@/utils/apis/bugAnalysis'

const STORAGE_KEY = 'ai-bug-agent-history'
const isH5 = true

const form = reactive({
  issueTitle: '',
  stack: '',
  symptom: '',
  errorLog: '',
  codeSnippet: '',
  expectedBehavior: '',
  triedSteps: ''
})

const loading = ref(false)
const loadingFollowUp = ref(false)
const error = ref('')
const result = ref(null)
const followUpQuestion = ref('')
const followUps = ref([])
const historyRecords = ref(loadHistory())
const activeRecordId = ref('')
const fileInputRef = ref(null)
const pendingFileField = ref('')
const uploadedFiles = ref([])

const severityLabelMap = {
  low: '低',
  medium: '中',
  high: '高',
  critical: '紧急'
}

const canSubmit = computed(() => {
  return Boolean(form.issueTitle.trim() || form.symptom.trim() || form.errorLog.trim() || form.codeSnippet.trim())
})

function createId(prefix = 'bug') {
  return `${prefix}_${Date.now()}_${Math.random().toString(16).slice(2, 8)}`
}

function loadHistory() {
  try {
    return uni.getStorageSync(STORAGE_KEY) || []
  } catch (storageError) {
    console.warn('读取历史记录失败', storageError)
    return []
  }
}

function persistHistory() {
  uni.setStorageSync(STORAGE_KEY, historyRecords.value)
}

function resetForm() {
  form.issueTitle = ''
  form.stack = ''
  form.symptom = ''
  form.errorLog = ''
  form.codeSnippet = ''
  form.expectedBehavior = ''
  form.triedSteps = ''
  error.value = ''
  result.value = null
  followUpQuestion.value = ''
  followUps.value = []
  activeRecordId.value = ''
  uploadedFiles.value = []
}

function fillDemo() {
  form.issueTitle = '登录后偶发 401 并跳回登录页'
  form.stack = 'Vue 3 + TypeScript + Vite + Node.js'
  form.symptom = '用户登录成功后会短暂进入 dashboard，但 1-2 秒后偶发跳回 /login。刷新后有时恢复。'
  form.errorLog = 'GET /api/profile 401 Unauthorized\nCannot read properties of undefined (reading "name")'
  form.codeSnippet = `router.beforeEach((to) => {\n  const token = localStorage.getItem('token')\n  if (to.meta.requiresAuth && !token) {\n    return '/login'\n  }\n})\n\nconst user = await getProfile()\nuserName.value = user.name`
  form.expectedBehavior = '登录成功后应稳定停留在 dashboard，并正常展示用户资料。'
  form.triedSteps = '检查了 token 写入 localStorage；给模板加了可选链，但问题未完全消失。'
  uploadedFiles.value = []
}

function formatProbability(value) {
  const numeric = typeof value === 'number' ? value : Number(value || 0)
  return `${Math.round(numeric * 100)}%`
}

function formatDate(value) {
  if (!value) return '未知时间'
  const date = new Date(value)
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  const hour = `${date.getHours()}`.padStart(2, '0')
  const minute = `${date.getMinutes()}`.padStart(2, '0')
  return `${month}-${day} ${hour}:${minute}`
}

function buildRecord(resultValue) {
  return {
    id: createId('analysis'),
    createdAt: new Date().toISOString(),
    issueTitle: form.issueTitle,
    form: { ...form },
    result: resultValue,
    followUps: []
  }
}

function saveNewRecord(record) {
  historyRecords.value = [record, ...historyRecords.value].slice(0, 12)
  persistHistory()
  activeRecordId.value = record.id
}

function updateActiveRecord() {
  if (!activeRecordId.value) return

  historyRecords.value = historyRecords.value.map((item) => {
    if (item.id !== activeRecordId.value) {
      return item
    }

    return {
      ...item,
      issueTitle: form.issueTitle,
      form: { ...form },
      result: result.value,
      followUps: [...followUps.value]
    }
  })

  persistHistory()
}

function loadHistoryRecord(id) {
  const record = historyRecords.value.find((item) => item.id === id)
  if (!record) return

  Object.assign(form, record.form)
  result.value = record.result
  followUps.value = record.followUps || []
  activeRecordId.value = record.id
  error.value = ''
  followUpQuestion.value = ''
  uploadedFiles.value = []
}

function clearHistory() {
  historyRecords.value = []
  persistHistory()
  if (activeRecordId.value) {
    activeRecordId.value = ''
  }
}

function removeUploadedFile(field) {
  uploadedFiles.value = uploadedFiles.value.filter((item) => item.field !== field)
}

function setFieldFromFile(field, name, content) {
  form[field] = content
  const labelMap = {
    errorLog: '日志文件',
    codeSnippet: '代码文件'
  }
  uploadedFiles.value = [
    ...uploadedFiles.value.filter((item) => item.field !== field),
    { field, name, label: labelMap[field] || '文件' }
  ]
}

function openFilePicker(field) {
  pendingFileField.value = field

  // #ifdef H5
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
    fileInputRef.value.click()
    return
  }
  // #endif

  // #ifdef MP-WEIXIN
  wx.chooseMessageFile({
    count: 1,
    type: 'file',
    success: (res) => {
      const file = res.tempFiles?.[0]
      if (!file) return
      wx.getFileSystemManager().readFile({
        filePath: file.path,
        encoding: 'utf8',
        success: (readRes) => {
          setFieldFromFile(field, file.name || '未命名文件', String(readRes.data || '').slice(0, 12000))
        }
      })
    }
  })
  // #endif
}

function handleFilePicked(event) {
  const file = event?.target?.files?.[0]
  const field = pendingFileField.value
  if (!file || !field) return

  const reader = new FileReader()
  reader.onload = () => {
    setFieldFromFile(field, file.name, String(reader.result || '').slice(0, 12000))
  }
  reader.readAsText(file)
}

async function analyzeBug() {
  if (!canSubmit.value || loading.value) {
    return
  }

  error.value = ''
  result.value = null
  followUps.value = []
  followUpQuestion.value = ''
  loading.value = true

  try {
    result.value = await analyzeBugWithAI({ ...form })
    const record = buildRecord(result.value)
    saveNewRecord(record)
  } catch (analysisError) {
    console.error('Bug analysis failed:', analysisError)
    error.value = analysisError.message || '分析失败，请稍后重试'
  } finally {
    loading.value = false
  }
}

async function askFollowUp() {
  if (!followUpQuestion.value.trim() || !result.value || loadingFollowUp.value) {
    return
  }

  loadingFollowUp.value = true
  error.value = ''

  const question = followUpQuestion.value.trim()
  try {
    const followUpResult = await analyzeBugFollowUpWithAI({
      originalPrompt: JSON.stringify({ ...form }),
      currentAnalysis: result.value,
      followUps: followUps.value,
      question
    })

    followUps.value = [
      ...followUps.value,
      {
        id: createId('followup'),
        question,
        ...followUpResult
      }
    ]
    followUpQuestion.value = ''
    updateActiveRecord()
  } catch (followUpError) {
    console.error('Follow-up failed:', followUpError)
    error.value = followUpError.message || '继续追问失败，请稍后重试'
  } finally {
    loadingFollowUp.value = false
  }
}
</script>

<style scoped>
.container {
  min-height: 100vh;
  padding: 32rpx;
  background:
    radial-gradient(circle at top left, rgba(255, 176, 117, 0.28), transparent 32%),
    radial-gradient(circle at top right, rgba(87, 196, 229, 0.22), transparent 28%),
    linear-gradient(180deg, #0f172a 0%, #172554 100%);
}

.hero,
.notice-card,
.history-card,
.form-card,
.status-card,
.error-card,
.summary-card,
.panel {
  background: rgba(255, 255, 255, 0.94);
  border-radius: 28rpx;
  box-shadow: 0 16rpx 40rpx rgba(15, 23, 42, 0.14);
}

.hero {
  padding: 36rpx 32rpx;
  margin-bottom: 24rpx;
}

.eyebrow {
  display: block;
  font-size: 22rpx;
  letter-spacing: 3rpx;
  color: #ea580c;
  font-weight: 700;
  margin-bottom: 12rpx;
}

.title {
  display: block;
  font-size: 52rpx;
  font-weight: 800;
  color: #0f172a;
}

.subtitle {
  display: block;
  margin-top: 14rpx;
  font-size: 26rpx;
  line-height: 1.6;
  color: #475569;
}

.notice-card,
.history-card,
.status-card,
.error-card,
.summary-card,
.panel,
.form-card {
  padding: 28rpx;
  margin-bottom: 24rpx;
}

.notice-title,
.panel-title,
.summary-title,
.status-title,
.error-title,
.history-title {
  display: block;
  font-size: 30rpx;
  font-weight: 700;
  color: #0f172a;
  margin-bottom: 12rpx;
}

.notice-text,
.status-text,
.error-text,
.summary-text,
.item-body,
.tradeoff,
.empty-text,
.follow-up-answer,
.follow-up-next,
.follow-up-caution {
  display: block;
  font-size: 24rpx;
  line-height: 1.7;
  color: #475569;
}

.history-head,
.field-head,
.summary-head,
.list-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
}

.history-list,
.list,
.follow-up-list {
  display: flex;
  flex-direction: column;
  gap: 18rpx;
}

.history-item,
.list-item,
.follow-up-item,
.upload-item {
  background: #f8fafc;
  border-radius: 20rpx;
  padding: 20rpx;
}

.history-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.history-name,
.item-title,
.follow-up-question,
.upload-name {
  display: block;
  font-size: 24rpx;
  font-weight: 700;
  color: #0f172a;
}

.history-meta,
.history-arrow,
.probability,
.tradeoff {
  font-size: 22rpx;
}

.history-meta {
  display: block;
  margin-top: 8rpx;
  color: #64748b;
}

.history-arrow,
.probability {
  font-weight: 700;
  color: #0369a1;
}

.field {
  margin-bottom: 24rpx;
}

.label {
  display: block;
  font-size: 24rpx;
  font-weight: 700;
  color: #1e293b;
}

.input,
.textarea {
  width: 100%;
  box-sizing: border-box;
  background: #f8fafc;
  border: 2rpx solid #dbeafe;
  border-radius: 20rpx;
  padding: 22rpx 24rpx;
  font-size: 24rpx;
  color: #0f172a;
  margin-top: 12rpx;
}

.textarea {
  min-height: 180rpx;
}

.textarea.small {
  min-height: 120rpx;
}

.textarea.medium {
  min-height: 180rpx;
}

.textarea.large {
  min-height: 260rpx;
}

.actions {
  display: flex;
  gap: 16rpx;
  flex-wrap: wrap;
}

.actions.compact {
  margin-top: 16rpx;
}

.primary-btn,
.ghost-btn,
.tiny-btn,
.link-btn {
  border-radius: 999rpx;
  font-size: 24rpx;
  font-weight: 700;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

.primary-btn,
.ghost-btn {
  min-width: 180rpx;
  height: 84rpx;
}

.primary-btn {
  background: linear-gradient(135deg, #ea580c 0%, #f97316 100%);
  color: #fff;
}

.primary-btn[disabled] {
  opacity: 0.65;
}

.ghost-btn,
.tiny-btn {
  background: #eff6ff;
  color: #1d4ed8;
}

.tiny-btn {
  height: 58rpx;
  min-width: 120rpx;
  padding: 0 20rpx;
  font-size: 20rpx;
}

.link-btn {
  background: transparent;
  color: #ea580c;
  font-size: 20rpx;
  padding: 0;
}

.upload-list {
  display: flex;
  flex-direction: column;
  gap: 12rpx;
  margin-bottom: 24rpx;
}

.upload-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.status-card {
  text-align: center;
}

.spinner {
  width: 64rpx;
  height: 64rpx;
  margin: 0 auto 16rpx;
  border: 6rpx solid rgba(14, 165, 233, 0.18);
  border-top-color: #0ea5e9;
  border-radius: 50%;
  animation: spin 0.9s linear infinite;
}

.severity {
  padding: 8rpx 18rpx;
  border-radius: 999rpx;
  font-size: 20rpx;
  font-weight: 700;
}

.severity-low {
  background: #dcfce7;
  color: #166534;
}

.severity-medium {
  background: #fef3c7;
  color: #92400e;
}

.severity-high {
  background: #fee2e2;
  color: #b91c1c;
}

.severity-critical {
  background: #e9d5ff;
  color: #7c3aed;
}

.result-stack {
  display: flex;
  flex-direction: column;
}

.rank {
  color: #ea580c;
  font-weight: 800;
  font-size: 22rpx;
}

.tradeoff {
  margin-top: 12rpx;
  color: #9a3412;
}

.chips,
.tool-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 14rpx;
}

.chips {
  margin-top: 8rpx;
}

.tool-chips {
  margin-top: 16rpx;
}

.chip,
.tool-chip {
  border-radius: 999rpx;
  padding: 10rpx 18rpx;
  font-size: 22rpx;
}

.chip {
  background: #eff6ff;
  color: #1d4ed8;
}

.tool-chip {
  background: #fff7ed;
  color: #c2410c;
}

.follow-up-question {
  margin-bottom: 10rpx;
}

.follow-up-next,
.follow-up-caution {
  margin-top: 8rpx;
}

.hidden-file-input {
  display: none;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
