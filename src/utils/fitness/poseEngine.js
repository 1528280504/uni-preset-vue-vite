let poseLandmarker = null
let visionModule = null

const MEDIAPIPE_VERSION = '0.10.14'
const VISION_BUNDLE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/vision_bundle.mjs`
const WASM_BASE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MEDIAPIPE_VERSION}/wasm`
const MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task'

export const isPoseEngineSupported = () => typeof window !== 'undefined' && typeof document !== 'undefined'

export const loadPoseEngine = async () => {
  if (!isPoseEngineSupported()) {
    throw new Error('当前环境暂不支持前端姿态识别 PoC')
  }

  if (poseLandmarker) return poseLandmarker

  const module = await import(/* @vite-ignore */ VISION_BUNDLE_URL)
  visionModule = module
  const { FilesetResolver, PoseLandmarker } = module
  const vision = await FilesetResolver.forVisionTasks(WASM_BASE_URL)

  poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
    baseOptions: {
      modelAssetPath: MODEL_URL
    },
    runningMode: 'VIDEO',
    numPoses: 1,
    minPoseDetectionConfidence: 0.5,
    minPosePresenceConfidence: 0.5,
    minTrackingConfidence: 0.5
  })

  return poseLandmarker
}

export const analyzePoseFromVideo = async (fileUrl, onProgress) => {
  const detector = await loadPoseEngine()

  const video = document.createElement('video')
  video.src = fileUrl
  video.crossOrigin = 'anonymous'
  video.muted = true
  video.playsInline = true

  await new Promise((resolve, reject) => {
    video.addEventListener('loadedmetadata', resolve, { once: true })
    video.addEventListener('error', () => reject(new Error('视频加载失败，请尝试重新选择视频')), { once: true })
    video.load()
  })

  const durationMs = video.duration * 1000
  const samples = []
  const stepMs = 120

  let now = 0
  while (now < durationMs) {
    video.currentTime = now / 1000
    await new Promise((resolve) => {
      video.addEventListener('seeked', resolve, { once: true })
    })
    const result = detector.detectForVideo(video, now)
    if (result?.landmarks?.[0]) {
      samples.push({
        timeMs: now,
        landmarks: result.landmarks[0]
      })
    }
    now += stepMs
    if (onProgress) {
      onProgress(Math.min(now / durationMs, 1))
    }
  }

  return samples
}
