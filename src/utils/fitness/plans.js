import { getActionById } from './actions'

const TASKS = {
  'squat-base': {
    id: 'squat-base',
    type: 'train',
    title: '深蹲基础组',
    actionId: 'squat',
    duration: '8 分钟',
    needsCheck: false,
    planId: 'squat-7d',
    taskId: 'day2-train'
  },
  'squat-check': {
    id: 'squat-check',
    type: 'check',
    title: '深蹲动作复测',
    actionId: 'squat',
    duration: '6 分钟',
    needsCheck: true,
    planId: 'squat-7d',
    taskId: 'day5-check'
  },
  'squat-depth-fix': {
    id: 'squat-depth-fix',
    type: 'corrective',
    title: '深蹲底部控制练习',
    actionId: 'squat',
    duration: '8 分钟',
    needsCheck: false,
    planId: 'squat-7d',
    taskId: 'fix-depth'
  },
  'squat-torso-fix': {
    id: 'squat-torso-fix',
    type: 'corrective',
    title: '核心稳定深蹲练习',
    actionId: 'squat',
    duration: '7 分钟',
    needsCheck: false,
    planId: 'squat-7d',
    taskId: 'fix-torso'
  },
  'squat-balance-fix': {
    id: 'squat-balance-fix',
    type: 'corrective',
    title: '慢速分段深蹲练习',
    actionId: 'squat',
    duration: '8 分钟',
    needsCheck: false,
    planId: 'squat-7d',
    taskId: 'fix-balance'
  },
  'plank-core': {
    id: 'plank-core',
    type: 'train',
    title: '核心稳定基础组',
    actionId: 'plank',
    duration: '6 分钟',
    needsCheck: false,
    planId: 'core-7d',
    taskId: 'day2-core'
  },
  'lunge-base': {
    id: 'lunge-base',
    type: 'train',
    title: '弓步蹲基础组',
    actionId: 'lunge',
    duration: '7 分钟',
    needsCheck: false,
    planId: 'lower-7d',
    taskId: 'day2-lunge'
  },
  'recovery-light': {
    id: 'recovery-light',
    type: 'recovery',
    title: '轻恢复拉伸',
    actionId: 'plank',
    duration: '5 分钟',
    needsCheck: false,
    planId: 'recovery',
    taskId: 'recovery-5m'
  }
}

const ISSUE_TASK_MAP = {
  下蹲深度不足: 'squat-depth-fix',
  躯干前倾较多: 'squat-torso-fix',
  左右发力不够均衡: 'squat-balance-fix'
}

export const getTaskById = (taskId) => {
  const task = TASKS[taskId]
  if (!task) return null
  const action = getActionById(task.actionId)
  return {
    ...task,
    actionName: action?.name || '未知动作'
  }
}

export const getIssueMappedTask = (issueTitle) => {
  const taskId = ISSUE_TASK_MAP[issueTitle]
  if (!taskId) return null
  return getTaskById(taskId)
}

export const getDefaultTask = () => getTaskById('squat-base')

export const getAlternativeTaskPool = () => {
  return ['plank-core', 'lunge-base', 'recovery-light', 'squat-base']
    .map(getTaskById)
    .filter(Boolean)
}
