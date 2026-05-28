/**
 * 视频切段工具
 * 根据识别的击球时间点自动切割视频
 */

/**
 * 生成切段配置
 * @param {Array} results - 击球识别结果
 * @param {number} duration - 视频总时长
 * @param {number} padding - 每段前后的缓冲时间（秒）
 */
export function generateSegments(results, duration, padding = 1) {
  if (!results || results.length === 0) {
    return []
  }

  const segments = []

  results.forEach((hit, index) => {
    const startTime = Math.max(0, hit.timestamp - padding)
    const endTime = Math.min(duration, hit.timestamp + padding)

    segments.push({
      id: index,
      startTime,
      endTime,
      duration: endTime - startTime,
      hitTime: hit.timestamp,
      action: hit.action,
      confidence: hit.confidence
    })
  })

  return segments
}

/**
 * 合并重叠的切段
 */
export function mergeOverlappingSegments(segments, minGap = 0.5) {
  if (segments.length <= 1) {
    return segments
  }

  const sorted = [...segments].sort((a, b) => a.startTime - b.startTime)
  const merged = [sorted[0]]

  for (let i = 1; i < sorted.length; i++) {
    const current = sorted[i]
    const last = merged[merged.length - 1]

    // 如果间隔小于 minGap，则合并
    if (current.startTime - last.endTime < minGap) {
      last.endTime = Math.max(last.endTime, current.endTime)
      last.duration = last.endTime - last.startTime
    } else {
      merged.push(current)
    }
  }

  return merged
}

/**
 * 导出切段信息为 CSV
 */
export function exportSegmentsAsCSV(segments) {
  let csv = '序号,开始时间,结束时间,时长,击球时间,动作,置信度\n'

  segments.forEach((seg, index) => {
    csv += `${index + 1},${formatTime(seg.startTime)},${formatTime(seg.endTime)},${seg.duration.toFixed(2)}s,${formatTime(seg.hitTime)},${seg.action},${(seg.confidence * 100).toFixed(1)}%\n`
  })

  return csv
}

/**
 * 导出为 FFmpeg 命令
 * 用于批量切割视频
 */
export function exportAsFFmpegCommands(segments, inputFile, outputDir = './segments') {
  const commands = []

  segments.forEach((seg, index) => {
    const outputFile = `${outputDir}/segment_${index + 1}_${seg.action}.mp4`
    const cmd = `ffmpeg -i "${inputFile}" -ss ${seg.startTime} -to ${seg.endTime} -c copy "${outputFile}"`
    commands.push(cmd)
  })

  return commands.join('\n')
}

/**
 * 格式化时间
 */
function formatTime(seconds) {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 100)
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
}

/**
 * 生成时间轴标记
 * 用于视频编辑软件（如 DaVinci Resolve、Premiere）
 */
export function generateTimelineMarkers(segments) {
  return segments.map((seg, index) => ({
    name: `${index + 1}. ${seg.action}`,
    color: getColorByAction(seg.action),
    startFrame: secondsToFrames(seg.hitTime, 30), // 假设 30fps
    duration: 1
  }))
}

/**
 * 根据动作类型获取颜色
 */
function getColorByAction(action) {
  const colorMap = {
    '正手击球': '#FF6B6B',
    '反手击球': '#4ECDC4',
    '扣杀': '#FFE66D',
    '放网': '#95E1D3',
    '挑球': '#C7CEEA',
    '防守': '#FF8B94'
  }
  return colorMap[action] || '#CCCCCC'
}

/**
 * 秒转帧数
 */
function secondsToFrames(seconds, fps = 30) {
  return Math.round(seconds * fps)
}
