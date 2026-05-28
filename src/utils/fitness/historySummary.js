import { fitnessActions } from './actions'

export const getAverageScore = (history = []) => {
  if (!history.length) return 0
  const total = history.reduce((sum, item) => sum + (item.score || 0), 0)
  return Math.round(total / history.length)
}

export const getScoreTrend = (history = []) => {
  if (history.length < 2) return null
  const latest = history[0]?.score || 0
  const previous = history[1]?.score || 0
  return latest - previous
}

export const getActionScoreTrend = (history = [], actionId) => {
  const actionHistory = history.filter(item => item.actionId === actionId)
  if (actionHistory.length < 2) return null
  return (actionHistory[0]?.score || 0) - (actionHistory[1]?.score || 0)
}

export const getWeakIssueSummary = (history = []) => {
  const issueMap = new Map()
  history.forEach((record) => {
    ;(record.issues || []).forEach((issue) => {
      const current = issueMap.get(issue.title) || { title: issue.title, count: 0, latestFix: issue.fix }
      current.count += 1
      current.latestFix = issue.fix
      issueMap.set(issue.title, current)
    })
  })
  return Array.from(issueMap.values()).sort((a, b) => b.count - a.count)
}

export const getActionPerformance = (history = []) => {
  return fitnessActions.map((action) => {
    const actionRecords = history.filter(item => item.actionId === action.id)
    const average = getAverageScore(actionRecords)
    return {
      ...action,
      count: actionRecords.length,
      averageScore: average
    }
  }).filter(item => item.count > 0).sort((a, b) => a.averageScore - b.averageScore)
}

export const getRecommendedNextAction = (history = []) => {
  const performance = getActionPerformance(history)
  if (performance.length) {
    return performance[0]
  }
  return fitnessActions[0]
}
