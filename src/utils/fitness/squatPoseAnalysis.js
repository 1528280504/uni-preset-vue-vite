const LEFT_SHOULDER = 11
const RIGHT_SHOULDER = 12
const LEFT_HIP = 23
const RIGHT_HIP = 24
const LEFT_KNEE = 25
const RIGHT_KNEE = 26
const LEFT_ANKLE = 27
const RIGHT_ANKLE = 28

const averagePoint = (a, b) => ({
  x: (a.x + b.x) / 2,
  y: (a.y + b.y) / 2,
  z: ((a.z || 0) + (b.z || 0)) / 2
})

const angleBetween = (a, b, c) => {
  const ab = { x: a.x - b.x, y: a.y - b.y }
  const cb = { x: c.x - b.x, y: c.y - b.y }
  const dot = ab.x * cb.x + ab.y * cb.y
  const magAB = Math.sqrt(ab.x ** 2 + ab.y ** 2)
  const magCB = Math.sqrt(cb.x ** 2 + cb.y ** 2)
  if (!magAB || !magCB) return 180
  const cos = Math.min(1, Math.max(-1, dot / (magAB * magCB)))
  return Math.round((Math.acos(cos) * 180) / Math.PI)
}

export const buildSquatMetrics = (landmarks = []) => {
  const required = [LEFT_HIP, RIGHT_HIP, LEFT_KNEE, RIGHT_KNEE, LEFT_ANKLE, RIGHT_ANKLE, LEFT_SHOULDER, RIGHT_SHOULDER]
  const ready = required.every(index => landmarks[index])
  if (!ready) return null

  const hip = averagePoint(landmarks[LEFT_HIP], landmarks[RIGHT_HIP])
  const knee = averagePoint(landmarks[LEFT_KNEE], landmarks[RIGHT_KNEE])
  const ankle = averagePoint(landmarks[LEFT_ANKLE], landmarks[RIGHT_ANKLE])
  const shoulder = averagePoint(landmarks[LEFT_SHOULDER], landmarks[RIGHT_SHOULDER])

  const leftKneeAngle = angleBetween(landmarks[LEFT_HIP], landmarks[LEFT_KNEE], landmarks[LEFT_ANKLE])
  const rightKneeAngle = angleBetween(landmarks[RIGHT_HIP], landmarks[RIGHT_KNEE], landmarks[RIGHT_ANKLE])
  const averageKneeAngle = Math.round((leftKneeAngle + rightKneeAngle) / 2)
  const hipDrop = Math.max(0, ankle.y - hip.y)
  const torsoLean = Math.abs(shoulder.x - hip.x)
  const kneeOffset = Math.abs(
    ((landmarks[LEFT_KNEE].x - landmarks[LEFT_ANKLE].x) + (landmarks[RIGHT_KNEE].x - landmarks[RIGHT_ANKLE].x)) / 2
  )

  return {
    leftKneeAngle,
    rightKneeAngle,
    averageKneeAngle,
    hipDrop,
    torsoLean,
    kneeOffset
  }
}

export const buildSquatFeedback = (metrics) => {
  if (!metrics) {
    return {
      score: 0,
      issues: [{ title: '未识别到稳定人体关键点', detail: '当前视频画面无法稳定识别全身关键点。', fix: '请固定机位并确保全身完整入镜。' }]
    }
  }

  let score = 88
  const issues = []

  if (metrics.averageKneeAngle > 112) {
    score -= 8
    issues.push({
      title: '下蹲深度不足',
      detail: `当前平均膝角约 ${metrics.averageKneeAngle}°，说明下蹲幅度还不够深。`,
      fix: '下一次尝试在最低点多停留半秒，先慢速完成标准深蹲。'
    })
  }

  if (metrics.kneeOffset > 0.045) {
    score -= 7
    issues.push({
      title: '膝盖轨迹不稳定',
      detail: '膝盖和脚尖方向存在偏移，可能会出现轻微内扣或外偏。',
      fix: '下蹲和起身时都主动让膝盖朝向脚尖方向。'
    })
  }

  if (metrics.torsoLean > 0.09) {
    score -= 6
    issues.push({
      title: '躯干前倾偏多',
      detail: '下蹲过程中上半身前倾略多，核心稳定性还可以加强。',
      fix: '先降低训练速度，保持胸口打开、核心收紧。'
    })
  }

  if (!issues.length) {
    issues.push({
      title: '基础动作较稳定',
      detail: '当前深蹲姿态整体稳定，可以开始关注节奏和重复次数的一致性。',
      fix: '建议继续练 2-3 组，并记录每组动作质量是否一致。'
    })
  }

  return {
    score: Math.max(58, score),
    issues
  }
}
