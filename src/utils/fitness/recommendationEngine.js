import { getAlternativeTaskPool, getDefaultTask, getIssueMappedTask, getTaskById } from './plans'

const DAY_MS = 24 * 60 * 60 * 1000

const getDateKey = (date = Date.now()) => {
  const current = new Date(date)
  const year = current.getFullYear()
  const month = `${current.getMonth() + 1}`.padStart(2, '0')
  const day = `${current.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

const getRepeatedIssue = (history = []) => {
  const map = new Map()
  history.slice(0, 3).forEach((item) => {
    const issueTitle = item?.issues?.[0]?.title
    if (!issueTitle) return
    map.set(issueTitle, (map.get(issueTitle) || 0) + 1)
  })
  let candidate = null
  map.forEach((count, title) => {
    if (count >= 2 && (!candidate || count > candidate.count)) {
      candidate = { title, count }
    }
  })
  return candidate
}

const buildPrimaryTask = (history = [], userState = {}) => {
  if (!history.length) {
    return {
      task: getDefaultTask(),
      reason: '先从最适合新手起步的基础动作开始，优先建立动作标准感。'
    }
  }

  if ((userState.skipDays || 0) >= 3) {
    return {
      task: getTaskById('recovery-light'),
      reason: '你已经有几天没训练，先用轻恢复任务找回节奏更容易坚持。'
    }
  }

  const repeatedIssue = getRepeatedIssue(history)
  if (repeatedIssue?.title) {
    const mappedTask = getIssueMappedTask(repeatedIssue.title)
    if (mappedTask) {
      return {
        task: mappedTask,
        reason: `最近反复出现“${repeatedIssue.title}”，优先做针对性纠错训练更有效。`
      }
    }
  }

  const latest = history[0]
  if (latest?.actionId === 'squat') {
    return {
      task: getTaskById('plank-core'),
      reason: '昨天已练过下肢，今天先补核心稳定，减少重复疲劳。'
    }
  }

  return {
    task: getDefaultTask(),
    reason: '继续高频基础动作训练，最容易形成可感知的进步。'
  }
}

const buildAlternatives = (primaryTask) => {
  return getAlternativeTaskPool()
    .filter(item => item.id !== primaryTask.id)
    .slice(0, 3)
    .map((item) => {
      if (item.type === 'recovery') {
        return { ...item, reason: '时间少或状态一般时，也能保持训练连续性。' }
      }
      if (item.actionId === primaryTask.actionId) {
        return { ...item, reason: '同一动作的另一种练法，保持目标不变。' }
      }
      return { ...item, reason: '换一个方向练，降低枯燥感并保持完成率。' }
    })
}

export const getTodayRecommendation = ({ history = [], userState = {}, cache = null } = {}) => {
  const dateKey = getDateKey()
  if (cache?.dateKey === dateKey && cache?.primaryTask) {
    return cache
  }

  const { task, reason } = buildPrimaryTask(history, userState)
  const payload = {
    dateKey,
    generatedAt: Date.now(),
    primaryTask: task,
    reason,
    alternatives: buildAlternatives(task),
    // 简单按天复测：每 4 天给一次复测提示
    shouldCheckToday: history.length > 0 && Date.now() - (history[0].createdAt || 0) >= 4 * DAY_MS
  }
  return payload
}
