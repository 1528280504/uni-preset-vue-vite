const LEFT_SHOULDER = 11
const RIGHT_SHOULDER = 12
const LEFT_HIP = 23
const RIGHT_HIP = 24
const LEFT_KNEE = 25
const RIGHT_KNEE = 26
const LEFT_ANKLE = 27
const RIGHT_ANKLE = 28

const angle = (a, b, c) => {
  const ab = { x: a.x - b.x, y: a.y - b.y }
  const cb = { x: c.x - b.x, y: c.y - b.y }
  const dot = ab.x * cb.x + ab.y * cb.y
  const mag1 = Math.hypot(ab.x, ab.y)
  const mag2 = Math.hypot(cb.x, cb.y)
  if (!mag1 || !mag2) return 180
  const cosine = Math.max(-1, Math.min(1, dot / (mag1 * mag2)))
  return Math.round((Math.acos(cosine) * 180) / Math.PI)
}

const torsoLean = (shoulder, hip) => {
  const dx = shoulder.x - hip.x
  const dy = shoulder.y - hip.y
  const angleToVertical = Math.atan2(Math.abs(dx), Math.abs(dy || 0.0001))
  return Math.round((angleToVertical * 180) / Math.PI)
}

const averagePoint = (p1, p2) => ({
  x: (p1.x + p2.x) / 2,
  y: (p1.y + p2.y) / 2
})

const formatDuration = (durationMs = 0) => {
  const seconds = Math.max(1, Math.round(durationMs / 1000))
  return `${seconds} 秒`
}

const getDepthStatus = (minKneeAngle) => {
  if (minKneeAngle <= 95) {
    return {
      label: '深度达标',
      value: `${minKneeAngle}°`,
      tone: 'good',
      description: '最低点深度已经接近标准，继续保持底部控制。'
    }
  }
  if (minKneeAngle <= 110) {
    return {
      label: '深度一般',
      value: `${minKneeAngle}°`,
      tone: 'warn',
      description: '已经有下蹲动作，但最低点还可以再深一些。'
    }
  }
  return {
    label: '深度偏浅',
    value: `${minKneeAngle}°`,
    tone: 'risk',
    description: '目前主要卡在下蹲深度，建议先慢下来再做。'
  }
}

const getTorsoStatus = (maxTorso) => {
  if (maxTorso <= 24) {
    return {
      label: '躯干稳定',
      value: `${maxTorso}°`,
      tone: 'good',
      description: '上半身控制较稳，起身路径相对清晰。'
    }
  }
  if (maxTorso <= 32) {
    return {
      label: '前倾略多',
      value: `${maxTorso}°`,
      tone: 'warn',
      description: '前倾开始变明显，下一次要更关注核心收紧。'
    }
  }
  return {
    label: '前倾偏多',
    value: `${maxTorso}°`,
    tone: 'risk',
    description: '前倾较大，先把动作速度降下来再追求次数。'
  }
}

const getSymmetryStatus = (maxSymmetryGap) => {
  if (maxSymmetryGap <= 10) {
    return {
      label: '左右较均衡',
      value: `${maxSymmetryGap}°`,
      tone: 'good',
      description: '左右腿下蹲节奏接近，稳定性基础不错。'
    }
  }
  if (maxSymmetryGap <= 18) {
    return {
      label: '轻微不均衡',
      value: `${maxSymmetryGap}°`,
      tone: 'warn',
      description: '两侧发力略有差异，建议用慢速动作找平衡。'
    }
  }
  return {
    label: '不均衡明显',
    value: `${maxSymmetryGap}°`,
    tone: 'risk',
    description: '左右发力差异较大，先减少次数保证每次质量一致。'
  }
}

const getScoreLabel = (score) => {
  if (score >= 85) return '动作基础较稳'
  if (score >= 75) return '已经入门，还需打磨'
  return '建议先回到基础动作'
}

const getFrameMetrics = (landmarks) => {
  const leftKneeAngle = angle(landmarks[LEFT_HIP], landmarks[LEFT_KNEE], landmarks[LEFT_ANKLE])
  const rightKneeAngle = angle(landmarks[RIGHT_HIP], landmarks[RIGHT_KNEE], landmarks[RIGHT_ANKLE])
  const avgKneeAngle = Math.round((leftKneeAngle + rightKneeAngle) / 2)

  const centerShoulder = averagePoint(landmarks[LEFT_SHOULDER], landmarks[RIGHT_SHOULDER])
  const centerHip = averagePoint(landmarks[LEFT_HIP], landmarks[RIGHT_HIP])
  const torso = torsoLean(centerShoulder, centerHip)

  const hipDepth = Math.round(((centerHip.y - ((landmarks[LEFT_KNEE].y + landmarks[RIGHT_KNEE].y) / 2)) * 1000))

  return {
    avgKneeAngle,
    leftKneeAngle,
    rightKneeAngle,
    torso,
    hipDepth
  }
}

export const analyzeSquatFromPoseFrames = (samples) => {
  if (!samples.length) {
    throw new Error('没有识别到有效人体关键点，建议正对侧面、保持全身入镜后重试。')
  }

  const metrics = samples.map(item => ({
    timeMs: item.timeMs,
    ...getFrameMetrics(item.landmarks)
  }))

  let reps = 0
  let state = 'up'
  let minKneeAngle = 180
  let maxTorso = 0
  let maxSymmetryGap = 0

  metrics.forEach((frame) => {
    minKneeAngle = Math.min(minKneeAngle, frame.avgKneeAngle)
    maxTorso = Math.max(maxTorso, frame.torso)
    maxSymmetryGap = Math.max(maxSymmetryGap, Math.abs(frame.leftKneeAngle - frame.rightKneeAngle))

    if (state === 'up' && frame.avgKneeAngle < 110) state = 'down'
    if (state === 'down' && frame.avgKneeAngle > 155) {
      reps += 1
      state = 'up'
    }
  })

  const issues = []
  let score = 88

  if (minKneeAngle > 105) {
    issues.push({
      title: '下蹲深度不足',
      detail: '最低点时膝关节角度仍然偏大，说明下蹲幅度不够。',
      fix: '先减慢动作速度，尝试让髋部再向后下方坐一些。'
    })
    score -= 10
  }

  if (maxTorso > 32) {
    issues.push({
      title: '躯干前倾较多',
      detail: '下蹲时上半身前倾较明显，可能影响稳定性和发力路径。',
      fix: '先降低速度，收紧核心，想象胸口始终向前上方打开。'
    })
    score -= 8
  }

  if (maxSymmetryGap > 18) {
    issues.push({
      title: '左右发力不够均衡',
      detail: '左右腿在下蹲过程中的角度差异偏大，说明稳定性存在差距。',
      fix: '先用较慢节奏练习，关注两侧膝盖是否同步下沉和起身。'
    })
    score -= 6
  }

  if (!issues.length) {
    issues.push({
      title: '动作基础较稳定',
      detail: '本次深蹲完成度不错，主要目标是继续提升动作节奏和重复稳定性。',
      fix: '下一步可以记录更多组数，对比不同日期的动作质量。'
    })
  }

  const summary =
    reps > 0
      ? `识别到约 ${reps} 次深蹲动作，本次最需要先关注 ${issues[0].title}。`
      : `本次已识别到深蹲姿态变化，但动作次数不够稳定，建议录制更完整的一组动作。`

  const durationMs = Math.max(samples[samples.length - 1]?.timeMs || 0, 0)
  const scoreValue = Math.max(60, score)
  const depthStatus = getDepthStatus(minKneeAngle)
  const torsoStatus = getTorsoStatus(maxTorso)
  const symmetryStatus = getSymmetryStatus(maxSymmetryGap)
  const coachTips = [
    `下一次先盯住“${issues[0].title}”，不要一次改太多问题。`,
    reps > 0
      ? `保持同样机位，再录一组 ${Math.max(reps, 6)}-${Math.max(reps + 2, 8)} 次深蹲，方便对比是否更稳。`
      : '下一次录制时先站定 1 秒，再连续完成完整一组深蹲。',
    '练完立刻回看最低点和起身阶段，判断动作有没有比这次更稳。'
  ]

  return {
    score: scoreValue,
    scoreLabel: getScoreLabel(scoreValue),
    summary,
    reps,
    clipDuration: formatDuration(durationMs),
    createdAt: Date.now(),
    analysisMode: 'real',
    source: 'mediapipe-pose',
    confidence: samples.length >= 20 ? '较高' : '一般',
    priority: issues[0],
    metrics: {
      minKneeAngle,
      maxTorso,
      maxSymmetryGap
    },
    metricCards: [depthStatus, torsoStatus, symmetryStatus],
    coachTips,
    issues
  }
}
