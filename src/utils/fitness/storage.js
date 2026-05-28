const HISTORY_KEY = 'fitness-motion-history'
const USER_STATE_KEY = 'fitness-motion-user-state'
const TODAY_PLAN_KEY = 'fitness-motion-today-plan'
const QUEST_STATE_KEY = 'fitness-motion-quest-state'

export const getHistoryList = () => {
  try {
    return uni.getStorageSync(HISTORY_KEY) || []
  } catch (error) {
    return []
  }
}

export const saveHistoryItem = (item) => {
  const history = getHistoryList()
  history.unshift(item)
  uni.setStorageSync(HISTORY_KEY, history.slice(0, 50))
}

export const getHistoryById = (id) => getHistoryList().find(item => item.id === id)

export const getUserStateStorage = () => {
  try {
    return uni.getStorageSync(USER_STATE_KEY) || null
  } catch (error) {
    return null
  }
}

export const saveUserStateStorage = (state) => {
  uni.setStorageSync(USER_STATE_KEY, state)
}

export const getUserState = getUserStateStorage
export const saveUserState = saveUserStateStorage

export const getTodayPlanCache = () => {
  try {
    return uni.getStorageSync(TODAY_PLAN_KEY) || null
  } catch (error) {
    return null
  }
}

export const saveTodayPlanCache = (payload) => {
  uni.setStorageSync(TODAY_PLAN_KEY, payload)
}

export const getQuestStateStorage = () => {
  try {
    return uni.getStorageSync(QUEST_STATE_KEY) || null
  } catch (error) {
    return null
  }
}

export const saveQuestStateStorage = (state) => {
  uni.setStorageSync(QUEST_STATE_KEY, state)
}
