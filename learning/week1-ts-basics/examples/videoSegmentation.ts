export interface HitResult {
  timestamp: number
  action: string
  confidence: number
  description?: string
}

export interface Segment {
  readonly id: number
  startTime: number
  endTime: number
  duration: number
  hitTime: number
  action: string
  confidence: number
}

export interface TimelineMarker {
  name: string
  color: string
  startFrame: number
  duration: number
}

type ActionColorMap = Record<string, string>

export function generateSegments(
  results: HitResult[],
  duration: number,
  padding: number = 1
): Segment[] {
  if (results.length === 0) {
    return []
  }

  const segments: Segment[] = []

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

export function mergeOverlappingSegments(
  segments: Segment[],
  minGap: number = 0.5
): Segment[] {
  if (segments.length <= 1) {
    return segments
  }

  const sorted = [...segments].sort((a, b) => a.startTime - b.startTime)
  const merged: Segment[] = [sorted[0]]

  for (let i = 1; i < sorted.length; i += 1) {
    const current = sorted[i]
    const last = merged[merged.length - 1]

    if (current.startTime - last.endTime < minGap) {
      last.endTime = Math.max(last.endTime, current.endTime)
      last.duration = last.endTime - last.startTime
    } else {
      merged.push(current)
    }
  }

  return merged
}

export function exportSegmentsAsCSV(segments: Segment[]): string {
  let csv = '序号,开始时间,结束时间,时长,击球时间,动作,置信度\n'

  segments.forEach((segment, index) => {
    csv += `${index + 1},${formatTime(segment.startTime)},${formatTime(segment.endTime)},${segment.duration.toFixed(2)}s,${formatTime(segment.hitTime)},${segment.action},${(segment.confidence * 100).toFixed(1)}%\n`
  })

  return csv
}

export function exportAsFFmpegCommands(
  segments: Segment[],
  inputFile: string,
  outputDir: string = './segments'
): string {
  const commands: string[] = []

  segments.forEach((segment, index) => {
    const outputFile = `${outputDir}/segment_${index + 1}_${segment.action}.mp4`
    const command = `ffmpeg -i "${inputFile}" -ss ${segment.startTime} -to ${segment.endTime} -c copy "${outputFile}"`
    commands.push(command)
  })

  return commands.join('\n')
}

export function generateTimelineMarkers(segments: Segment[]): TimelineMarker[] {
  return segments.map((segment, index) => ({
    name: `${index + 1}. ${segment.action}`,
    color: getColorByAction(segment.action),
    startFrame: secondsToFrames(segment.hitTime, 30),
    duration: 1
  }))
}

function formatTime(seconds: number): string {
  const mins = Math.floor(seconds / 60)
  const secs = Math.floor(seconds % 60)
  const ms = Math.floor((seconds % 1) * 100)

  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}.${ms.toString().padStart(2, '0')}`
}

function getColorByAction(action: string): string {
  const colorMap: ActionColorMap = {
    正手击球: '#FF6B6B',
    反手击球: '#4ECDC4',
    扣杀: '#FFE66D',
    放网: '#95E1D3',
    挑球: '#C7CEEA',
    防守: '#FF8B94'
  }

  return colorMap[action] ?? '#CCCCCC'
}

function secondsToFrames(seconds: number, fps: number = 30): number {
  return Math.round(seconds * fps)
}
