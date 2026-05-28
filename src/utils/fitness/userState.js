import { getHistoryList, getUserStateStorage, saveUserStateStorage } from './storage'

const DEFAULT_USER_STATE = {
  goal: 'correction',
  level: 'beginner',
  stage: 'new',
  currentPlanId: 'squat-7d',
  currentDayIndex: 1,
  lastActionId: '',
  lastPrimaryIssue: '',
  recentTrainingCount7d: 0,
  skipDays: 0
}

const countRecentTrainings = (history = [], days = 7) => {
  const now = Date.now()
  const windowMs = days * 24 * 60 * 60 * 1000
  return history.filter(item => now - (item.createdAt || 0) <= windowMs).length
}

const getSkipDays = (history = []) => {
  if (!history.length) return 99
  const latest = history[0]
  const diffMs = Date.now() - (latest.createdAt || 0)
  return Math.max(0, Math.floor(diffMs / (24 * 60 * 60 * 1000)))
}

const getStage = (totalCount) => {
  if (totalCount < 3) return 'new'
  if (totalCount < 10) return 'habit'
  return 'stable'
}

export const getUserState = () => {
  const state = getUserStateStorage()
  return {
    ...DEFAULT_USER_STATE,
    ...(state || {})
  }
}

export const saveUserState = (state) => {
  const nextState = {
    ...DEFAULT_USER_STATE,
    ...(state || {})
  }
  saveUserStateStorage(nextState)
  return nextState
}

export const hydrateUserStateFromHistory = () => {
  const history = getHistoryList()
  const current = getUserState()
  const latest = history[0] || {}
  return saveUserState({
    ...current,
    stage: getStage(history.length),
    lastActionId: latest.actionId || current.lastActionId,
    lastPrimaryIssue: latest?.issues?.[0]?.title || current.lastPrimaryIssue,
    recentTrainingCount7d: countRecentTrainings(history, 7),
    skipDays: getSkipDays(history)
  })
}

export const updateUserStateAfterTraining = (result) => {
  const history = getHistoryList()
  const current = getUserState()
  const latestIssue = result?.issues?.[0]?.title || ''
  return saveUserState({
    ...current,
    stage: getStage(history.length),
    currentPlanId: result?.planId || current.currentPlanId,
    currentDayIndex: Math.min((current.currentDayIndex || 1) + 1, 7),
    lastActionId: result?.actionId || current.lastActionId,
    lastPrimaryIssue: latestIssue || current.lastPrimaryIssue,
    recentTrainingCount7d: countRecentTrainings(history, 7),
    skipDays: 0
  })
}
