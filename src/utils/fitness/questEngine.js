import { getQuestStateStorage, saveQuestStateStorage } from './storage'

const DAY_MS = 24 * 60 * 60 * 1000

const DEFAULT_BOSSES = {
  depth: {
    bossId: 'depth',
    bossName: '深度魔像',
    issueTitle: '下蹲深度不足',
    maxHp: 100,
    hp: 100,
    defeats: 0,
    intro: '它会偷走你的下蹲幅度，专盯最低点。'
  },
  torso: {
    bossId: 'torso',
    bossName: '前倾幽影',
    issueTitle: '躯干前倾较多',
    maxHp: 100,
    hp: 100,
    defeats: 0,
    intro: '它会让你起身时失去核心稳定。'
  },
  balance: {
    bossId: 'balance',
    bossName: '失衡双生兽',
    issueTitle: '左右发力不够均衡',
    maxHp: 100,
    hp: 100,
    defeats: 0,
    intro: '它会制造两侧发力不同步。'
  },
  steady: {
    bossId: 'steady',
    bossName: '节奏守门人',
    issueTitle: '动作基础较稳定',
    maxHp: 140,
    hp: 140,
    defeats: 0,
    intro: '基础稳定后，它会考验你的重复一致性。'
  }
}

const ISSUE_TO_BOSS = {
  下蹲深度不足: 'depth',
  躯干前倾较多: 'torso',
  左右发力不够均衡: 'balance',
  动作基础较稳定: 'steady'
}

const createDefaultQuestState = () => ({
  bosses: JSON.parse(JSON.stringify(DEFAULT_BOSSES)),
  processedRecordIds: [],
  battleLogs: {},
  streakDays: 0,
  lastBattleDateKey: '',
  level: 1,
  xp: 0,
  totalStars: 0,
  totalBattles: 0,
  dailyChallengesByDate: {},
  safetyByDate: {}
})

const clamp = (value, min, max) => Math.min(max, Math.max(min, value))

const getDateKey = (timestamp = Date.now()) => {
  const date = new Date(timestamp)
  const year = date.getFullYear()
  const month = `${date.getMonth() + 1}`.padStart(2, '0')
  const day = `${date.getDate()}`.padStart(2, '0')
  return `${year}-${month}-${day}`
}

const daysBetween = (fromDateKey, toDateKey) => {
  if (!fromDateKey || !toDateKey) return 0
  const from = new Date(fromDateKey).getTime()
  const to = new Date(toDateKey).getTime()
  return Math.floor((to - from) / DAY_MS)
}

const getBossIdByIssue = (issueTitle) => ISSUE_TO_BOSS[issueTitle] || 'steady'

const calcDamage = ({ score = 0, scoreDelta = 0, issueChanged = false }) => {
  let damage = score >= 85 ? 24 : score >= 75 ? 16 : 10
  if (scoreDelta > 0) damage += Math.round(scoreDelta * 1.2)
  if (issueChanged) damage += 8
  return clamp(damage, 6, 40)
}

const calcStars = (score = 0) => {
  if (score >= 90) return 3
  if (score >= 80) return 2
  return 1
}

const calcXpGain = ({ score = 0, damage = 0, defeated = false, streakDays = 0 }) => {
  let gain = Math.floor(score / 8) + damage
  if (defeated) gain += 20
  if (streakDays >= 3) gain += 6
  return clamp(gain, 10, 80)
}

const getNextLevelXp = (level) => 120 + (level - 1) * 45

const levelUpWithXp = (level, xp, gained) => {
  let nextLevel = level
  let nextXp = xp + gained
  let leveledUp = 0
  while (nextXp >= getNextLevelXp(nextLevel)) {
    nextXp -= getNextLevelXp(nextLevel)
    nextLevel += 1
    leveledUp += 1
  }
  return {
    level: nextLevel,
    xp: nextXp,
    leveledUp,
    nextLevelXp: getNextLevelXp(nextLevel)
  }
}

const buildNextQuest = (issueTitle, actionName) => {
  if (issueTitle === '下蹲深度不足') {
    return {
      title: '底部停顿挑战',
      description: `下次做 ${actionName} 时，最低点停 0.5 秒，连续完成 6-8 次。`
    }
  }
  if (issueTitle === '躯干前倾较多') {
    return {
      title: '核心守线挑战',
      description: `下次先做 1 组慢速 ${actionName}，每次起身前先收紧核心。`
    }
  }
  if (issueTitle === '左右发力不够均衡') {
    return {
      title: '同步起身挑战',
      description: `下次做 ${actionName} 时，盯住双膝是否同步下沉和起身。`
    }
  }
  return {
    title: '稳定连击挑战',
    description: `下次继续做 ${actionName}，目标是同质量完成 2-3 组。`
  }
}

const createDailyChallenges = () => ({
  completeOne: { id: 'completeOne', title: '完成1次训练', done: false },
  highScore: { id: 'highScore', title: '本次得分达到80+', done: false },
  heavyHit: { id: 'heavyHit', title: '单次造成15+伤害', done: false }
})

const updateDailyChallenges = (existing, battle) => {
  const next = existing || createDailyChallenges()
  next.completeOne.done = true
  if ((battle.score || 0) >= 80) next.highScore.done = true
  if ((battle.damage || 0) >= 15) next.heavyHit.done = true
  return next
}

const challengeSummary = (dailyChallenges) => {
  const list = Object.values(dailyChallenges || createDailyChallenges())
  const done = list.filter(item => item.done).length
  return {
    list,
    done,
    total: list.length
  }
}

export const getQuestState = () => {
  const state = getQuestStateStorage()
  return {
    ...createDefaultQuestState(),
    ...(state || {})
  }
}

export const saveQuestState = (state) => {
  const merged = {
    ...createDefaultQuestState(),
    ...(state || {})
  }
  saveQuestStateStorage(merged)
  return merged
}

export const settleQuestBattleForRecord = (record, history = []) => {
  if (!record?.id) return null
  const questState = getQuestState()

  if (questState.processedRecordIds.includes(record.id)) {
    return questState.battleLogs[record.id] || null
  }

  const bossId = getBossIdByIssue(record?.issues?.[0]?.title || '')
  const boss = questState.bosses[bossId] || { ...DEFAULT_BOSSES.steady }
  const previousSameAction = history.find(item => item.id !== record.id && item.actionId === record.actionId)
  const scoreDelta = previousSameAction ? (record.score || 0) - (previousSameAction.score || 0) : 0
  const issueChanged = !!(previousSameAction?.issues?.[0]?.title && previousSameAction.issues[0].title !== record?.issues?.[0]?.title)
  const damage = calcDamage({
    score: record.score || 0,
    scoreDelta,
    issueChanged
  })

  const hpBefore = boss.hp
  const hpAfterRaw = boss.hp - damage
  const defeated = hpAfterRaw <= 0
  const hpAfter = defeated ? boss.maxHp : clamp(hpAfterRaw, 0, boss.maxHp)
  const nextBoss = {
    ...boss,
    hp: hpAfter,
    defeats: defeated ? boss.defeats + 1 : boss.defeats,
    lastSeenAt: Date.now(),
    lastDamage: damage
  }

  const recordDateKey = getDateKey(record.createdAt || Date.now())
  const gapDays = daysBetween(questState.lastBattleDateKey, recordDateKey)
  const streakDays =
    !questState.lastBattleDateKey || gapDays === 0
      ? Math.max(questState.streakDays, 1)
      : gapDays === 1
        ? questState.streakDays + 1
        : 1

  const stars = calcStars(record.score || 0)
  const xpGain = calcXpGain({
    score: record.score || 0,
    damage,
    defeated,
    streakDays
  })
  const levelBefore = questState.level
  const xpBefore = questState.xp
  const levelResult = levelUpWithXp(questState.level, questState.xp, xpGain)

  const primaryIssue = record?.issues?.[0]?.title || '动作基础较稳定'
  const battle = {
    recordId: record.id,
    createdAt: record.createdAt || Date.now(),
    bossId,
    bossName: boss.bossName,
    bossIntro: boss.intro,
    maxHp: boss.maxHp,
    damage,
    hpBefore,
    hpAfter,
    defeated,
    score: record.score || 0,
    scoreDelta,
    stars,
    xpGain,
    levelBefore,
    levelAfter: levelResult.level,
    leveledUp: levelResult.leveledUp,
    streakDays,
    primaryIssue,
    nextQuest: buildNextQuest(primaryIssue, record.actionName || '当前动作')
  }

  const todayChallenges = updateDailyChallenges(questState.dailyChallengesByDate[recordDateKey], battle)

  const nextState = {
    ...questState,
    bosses: {
      ...questState.bosses,
      [bossId]: nextBoss
    },
    processedRecordIds: [...questState.processedRecordIds, record.id].slice(-200),
    battleLogs: {
      ...questState.battleLogs,
      [record.id]: battle
    },
    streakDays,
    lastBattleDateKey: recordDateKey,
    level: levelResult.level,
    xp: levelResult.xp,
    totalStars: questState.totalStars + stars,
    totalBattles: questState.totalBattles + 1,
    dailyChallengesByDate: {
      ...questState.dailyChallengesByDate,
      [recordDateKey]: todayChallenges
    }
  }

  saveQuestState(nextState)
  return {
    ...battle,
    xpBefore,
    xpAfter: levelResult.xp,
    nextLevelXp: levelResult.nextLevelXp,
    dailyChallengeSummary: challengeSummary(todayChallenges)
  }
}

export const getTodayBossOverview = (history = []) => {
  const questState = getQuestState()
  const latestIssue = history[0]?.issues?.[0]?.title || '动作基础较稳定'
  const bossId = getBossIdByIssue(latestIssue)
  const boss = questState.bosses[bossId] || questState.bosses.steady
  return {
    bossId,
    bossName: boss.bossName,
    hp: boss.hp,
    maxHp: boss.maxHp,
    defeats: boss.defeats,
    issueTitle: latestIssue
  }
}

export const getQuestDashboard = () => {
  const questState = getQuestState()
  const todayKey = getDateKey()
  const todayChallenges = questState.dailyChallengesByDate[todayKey] || createDailyChallenges()
  const challengeInfo = challengeSummary(todayChallenges)
  const nextLevelXp = getNextLevelXp(questState.level)
  const weeklyChestProgress = questState.totalBattles % 5
  const hasTrainedToday = questState.lastBattleDateKey === todayKey
  const hasSafetyToday = !!questState.safetyByDate?.[todayKey]
  const lastActionGap = daysBetween(questState.lastBattleDateKey, todayKey)
  return {
    streakDays: questState.streakDays,
    level: questState.level,
    xp: questState.xp,
    nextLevelXp,
    totalStars: questState.totalStars,
    todayChallenges: challengeInfo.list,
    challengeDone: challengeInfo.done,
    challengeTotal: challengeInfo.total,
    weeklyChestProgress,
    weeklyChestTarget: 5,
    hasTrainedToday,
    hasSafetyToday,
    safetyMissionAvailable: !hasTrainedToday && !hasSafetyToday && lastActionGap <= 1
  }
}

export const claimSafetyMission = () => {
  const questState = getQuestState()
  const todayKey = getDateKey()

  if (questState.lastBattleDateKey === todayKey) {
    return {
      ok: false,
      reason: 'today_already_trained',
      message: '你今天已经完成训练，不需要保链任务。'
    }
  }

  if (questState.safetyByDate?.[todayKey]) {
    return {
      ok: false,
      reason: 'today_already_claimed',
      message: '今天的保链任务已完成。'
    }
  }

  const gap = daysBetween(questState.lastBattleDateKey, todayKey)
  if (gap > 1 && questState.lastBattleDateKey) {
    return {
      ok: false,
      reason: 'streak_already_broken',
      message: '连续天数已中断，建议今天先做一次正式训练重启连击。'
    }
  }

  const streakDays = gap === 1 ? questState.streakDays + 1 : Math.max(questState.streakDays, 1)
  const xpGain = 10
  const levelResult = levelUpWithXp(questState.level, questState.xp, xpGain)
  const nextState = {
    ...questState,
    streakDays,
    lastBattleDateKey: todayKey,
    level: levelResult.level,
    xp: levelResult.xp,
    safetyByDate: {
      ...(questState.safetyByDate || {}),
      [todayKey]: true
    }
  }
  saveQuestState(nextState)

  return {
    ok: true,
    streakDays,
    xpGain,
    levelBefore: questState.level,
    levelAfter: levelResult.level,
    leveledUp: levelResult.leveledUp
  }
}

export const getBossCodex = () => {
  const questState = getQuestState()
  const entries = Object.values(DEFAULT_BOSSES).map((bossTemplate) => {
    const bossState = questState.bosses[bossTemplate.bossId] || bossTemplate
    const battles = Object.values(questState.battleLogs || {})
      .filter(item => item.bossId === bossTemplate.bossId)
      .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
    const encounterCount = battles.length
    const lastSeenAt = battles.length ? battles[battles.length - 1].createdAt || 0 : 0
    const defeatHistory = battles
      .filter(item => item.defeated)
      .map(item => getDateKey(item.createdAt || Date.now()))
      .slice(-5)
      .reverse()
    const averageDamage = encounterCount
      ? Math.round(battles.reduce((sum, item) => sum + (item.damage || 0), 0) / encounterCount)
      : 0
    const recurrenceRate = questState.totalBattles
      ? Math.round((encounterCount / questState.totalBattles) * 100)
      : 0
    return {
      bossId: bossTemplate.bossId,
      bossName: bossTemplate.bossName,
      issueTitle: bossTemplate.issueTitle,
      intro: bossTemplate.intro,
      defeats: bossState.defeats || 0,
      hp: bossState.hp || bossTemplate.hp,
      maxHp: bossState.maxHp || bossTemplate.maxHp,
      encounterCount,
      recurrenceRate,
      averageDamage,
      lastSeenAt,
      defeatHistory
    }
  })
  return entries.sort((a, b) => b.recurrenceRate - a.recurrenceRate)
}
