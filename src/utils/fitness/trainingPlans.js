export const trainingPlans = [
  {
    id: 'squat-7d',
    name: '7天新手入门',
    icon: '🔰',
    description: '建立基础力量，先把深蹲和核心动作做标准。',
    duration: '7天',
    level: '新手友好',
    totalDays: 7,
    schedule: [
      { day: 1, actions: ['squat'], focus: '学习深蹲标准动作并完成基线体验' },
      { day: 2, actions: ['squat'], focus: '巩固深蹲节奏，提升动作稳定性' },
      { day: 3, actions: ['plank'], focus: '补核心稳定，减少下蹲代偿' },
      { day: 4, actions: ['plank'], focus: '提升核心耐力，增强动作控制' },
      { day: 5, actions: ['squat', 'plank'], focus: '下肢+核心组合训练，并做阶段复盘' },
      { day: 6, actions: ['squat', 'plank'], focus: '针对性修正动作问题' },
      { day: 7, actions: ['squat', 'plank'], focus: '总结复习，准备下一阶段训练' }
    ]
  },
  {
    id: 'home-14d',
    name: '居家全身塑形',
    icon: '🏠',
    description: '下肢、上肢、核心循环训练，均衡发展。',
    duration: '14天',
    level: '有基础更适合',
    totalDays: 14,
    schedule: [
      { day: 1, actions: ['squat', 'pushup'], focus: '下肢 + 上肢基础激活' },
      { day: 2, actions: ['plank', 'lunge'], focus: '核心 + 单侧稳定训练' },
      { day: 3, actions: ['squat', 'pushup', 'plank'], focus: '全身循环一轮' },
      { day: 4, actions: ['pushup', 'lunge'], focus: '上肢发力与下肢平衡' }
    ]
  },
  {
    id: 'quick-10d',
    name: '15分钟快速训练',
    icon: '⚡',
    description: '短时高效，适合忙碌人群保持训练连续性。',
    duration: '10天',
    level: '随时可练',
    totalDays: 10,
    schedule: [
      { day: 1, actions: ['squat', 'plank'], focus: '深蹲 + 核心快练' },
      { day: 2, actions: ['pushup', 'plank'], focus: '上肢 + 核心快练' },
      { day: 3, actions: ['squat', 'pushup'], focus: '上下肢组合快练' }
    ]
  }
]

export const getPlanById = (planId) => trainingPlans.find(item => item.id === planId) || trainingPlans[0]

export const getScheduleForDay = (plan, day) => {
  if (!plan?.schedule?.length) return null
  return plan.schedule.find(item => item.day === day) || plan.schedule[plan.schedule.length - 1]
}
