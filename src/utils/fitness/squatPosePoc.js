import { buildSquatFeedback, buildSquatMetrics } from './squatPoseAnalysis'

let poseLandmarkerPromise = null

const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'
const WASM_URL = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm'

const waitForEvent = (target, eventName) =>
  new Promise((resolve) => {
    const handler = () => {
      target.removeEventListener(eventName, handler)
      resolve()
    }
    target.addEventListener(eventName, handler)
  })

const seekTo = async (video, time) => {
  if (Math.abs(video.currentTime - time) < 0.05) return
  const seeking = waitForEvent(video, 'seeked')
  video.currentTime = time
  await seeking
}

const loadPoseLandmarker = async () => {
  if (poseLandmarkerPromise) return poseLandmarkerPromise

  poseLandmarkerPromise = (async () => {
    const { FilesetResolver, PoseLandmarker } = await import('@mediapipe/tasks-vision')
    const vision = await FilesetResolver.forVisionTasks(WASM_URL)
    return PoseLandmarker.createFromOptions(vision, {
      baseOptions: {
        modelAssetPath: MODEL_URL
      },
      runningMode: 'VIDEO',
      numPoses: 1
    })
  })()

  return poseLandmarkerPromise
}

const createVideoElement = async (videoSrc) => {
  const video = document.createElement('video')
  video.src = videoSrc
  video.muted = true
  video.playsInline = true
  video.crossOrigin = 'anonymous'
  await waitForEvent(video, 'loadedmetadata')
  return video
}

const summarizeFrames = (frames) => {
  if (!frames.length) return null
  const deepestFrame = [...frames].sort((a, b) => a.metrics.averageKneeAngle - b.metrics.averageKneeAngle)[0]
  const averageTorsoLean = frames.reduce((sum, item) => sum + item.metrics.torsoLean, 0) / frames.length
  const averageKneeOffset = frames.reduce((sum, item) => sum + item.metrics.kneeOffset, 0) / frames.length

  return {
    averageKneeAngle: deepestFrame.metrics.averageKneeAngle,
    kneeOffset: averageKneeOffset,
    torsoLean: averageTorsoLean,
    deepestTimestamp: deepestFrame.timestamp,
    sampledFrames: frames.length
  }
}

export const runSquatPosePoc = async (videoSrc, options = {}) => {
  // #ifndef H5
  throw new Error('当前真实姿态识别 PoC 先只支持 H5 环境。')
  // #endif

  const poseLandmarker = await loadPoseLandmarker()
  const sampleInterval = options.sampleInterval || 0.25
  const maxDuration = options.maxDuration || 16
  const video = await createVideoElement(videoSrc)

  const duration = Math.min(video.duration || 0, maxDuration)
  if (!duration) {
    throw new Error('视频时长异常，暂时无法分析。')
  }

  const frames = []
  for (let time = 0; time <= duration; time += sampleInterval) {
    await seekTo(video, Number(time.toFixed(2)))
    const result = poseLandmarker.detectForVideo(video, performance.now())
    const landmarks = result?.landmarks?.[0]
    const metrics = buildSquatMetrics(landmarks)
    if (metrics) {
      frames.push({ timestamp: time, metrics })
    }
  }

  const summary = summarizeFrames(frames)
  const feedback = buildSquatFeedback(summary)

  return {
    ...feedback,
    source: 'mediapipe-pose-landmarker',
    sampledFrames: summary?.sampledFrames || 0,
    deepestTimestamp: summary?.deepestTimestamp || 0,
    rawSummary: summary
  }
}
