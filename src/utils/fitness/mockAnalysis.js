import { getActionById } from './actions'
import { analyzePoseFromVideo, isPoseEngineSupported } from './poseEngine'
import { analyzeSquatFromPoseFrames } from './squatAnalyzer'

const templates = {
  squat: {
    score: 78,
    summary: '动作基础完成度不错，但稳定性和深度还可以继续优化。',
    issues: [
      { title: '下蹲深度不足', detail: '最低点停留不够，髋部下沉幅度偏小。', fix: '下次尝试在底部停留 0.5 秒，再起身。' },
      { title: '膝盖轻微内扣', detail: '下蹲过程里膝盖没有稳定朝向脚尖。', fix: '注意发力时主动向外打开膝盖。' }
    ]
  },
  pushup: {
    score: 72,
    summary: '上肢力量不错，但核心稳定还不够，动作节奏略快。',
    issues: [
      { title: '塌腰', detail: '下放阶段核心收紧不够，身体线条被破坏。', fix: '先做更少次数，优先保持身体成一直线。' },
      { title: '下放过快', detail: '离心控制不足，动作质量不稳定。', fix: '尝试用 2 秒下放、1 秒起身的节奏练习。' }
    ]
  },
  plank: {
    score: 80,
    summary: '基础姿态较稳定，但肩颈紧张和腰部控制还可提升。',
    issues: [
      { title: '肩部紧张', detail: '支撑时有轻微耸肩。', fix: '想象把肩膀向后下方放平。' },
      { title: '腰部控制一般', detail: '后半段出现轻微塌腰趋势。', fix: '缩短单次时长，优先保证姿态质量。' }
    ]
  },
  lunge: {
    score: 75,
    summary: '左右腿发力不够均衡，重心稳定性需要继续练习。',
    issues: [
      { title: '左右稳定性不一致', detail: '一侧更容易晃动，说明控制能力偏弱。', fix: '先从慢速做起，注意每次下沉都控制住。' },
      { title: '步幅略小', detail: '步幅不足会影响动作发力感受。', fix: '尝试稍微拉开前后脚距离，再观察膝盖轨迹。' }
    ]
  }
}

const buildRealSquatResult = async ({ actionId, videoPath, onProgress }) => {
  const samples = await analyzePoseFromVideo(videoPath, onProgress)
  const result = analyzeSquatFromPoseFrames(samples)
  const action = getActionById(actionId)

  return {
    id: `${Date.now()}`,
    actionId,
    actionName: action?.name || '未知动作',
    ...result
  }
}

export const analyzeActionVideo = async ({ actionId, videoPath, onProgress }) => {
  const action = getActionById(actionId)
  const template = templates[actionId]

  if (actionId === 'squat' && videoPath && isPoseEngineSupported()) {
    return buildRealSquatResult({ actionId, videoPath, onProgress })
  }

  await new Promise(resolve => setTimeout(resolve, 1600))

  return {
    id: `${Date.now()}`,
    actionId,
    actionName: action?.name || '未知动作',
    score: template?.score || 76,
    summary: template?.summary || '整体完成度尚可，建议继续关注动作稳定性。',
    issues: template?.issues || [],
    createdAt: Date.now(),
    clipDuration: `${Math.floor(Math.random() * 20) + 18} 秒`,
    analysisMode: 'mock',
    source: 'mock',
    confidence: '演示版',
    priority: template?.issues?.[0] || null,
    coachTips: [
      `下一次先只改“${template?.issues?.[0]?.title || '动作稳定性'}”，避免一次改太多。`,
      '继续固定机位拍摄，方便你对比前后两次的变化。',
      '先保证动作标准，再逐步增加次数和训练强度。'
    ]
  }
}
