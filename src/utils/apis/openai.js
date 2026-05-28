/**
 * OpenAI Vision API 集成
 * 策略：抽取视频关键帧图片 → 发给 GPT-4o Vision 分析
 * OpenAI Vision 不支持视频直传，只支持图片
 */

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'

/**
 * 抽取视频关键帧（平台分发）
 */
function extractFramesFromVideo(videoPath, frameCount = 4) {
  // #ifdef MP-WEIXIN
  return extractFramesMiniProgram(videoPath)
  // #endif

  // #ifndef MP-WEIXIN
  return extractFramesH5(videoPath, frameCount)
  // #endif
}

/** 小程序端：wx.getVideoInfo 取缩略图 */
function extractFramesMiniProgram(videoPath) {
  return new Promise((resolve, reject) => {
    wx.getVideoInfo({
      src: videoPath,
      success: (info) => {
        const thumbPath = info.thumbTempFilePath
        if (!thumbPath) { reject(new Error('无法获取缩略图，请确认视频为 mp4 格式')); return }
        wx.getFileSystemManager().readFile({
          filePath: thumbPath,
          encoding: 'base64',
          success: (res) => resolve([{ timestamp: (info.duration || 10) / 2, base64: res.data }]),
          fail: (err) => reject(new Error('读取缩略图失败: ' + (err.errMsg || '')))
        })
      },
      fail: (err) => reject(new Error('获取视频信息失败: ' + (err.errMsg || '')))
    })
  })
}

/** H5 端：video + canvas 截帧 */
function extractFramesH5(videoPath, frameCount) {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video')
    video.src = videoPath
    video.crossOrigin = 'anonymous'
    video.muted = true
    video.playsInline = true
    video.addEventListener('loadedmetadata', async () => {
      const duration = video.duration
      const canvas = document.createElement('canvas')
      canvas.width = 480; canvas.height = 270
      const ctx = canvas.getContext('2d')
      const frames = []
      for (let i = 0; i < frameCount; i++) {
        const ts = (duration / (frameCount + 1)) * (i + 1)
        try { frames.push({ timestamp: ts, base64: await seekAndCapture(video, canvas, ctx, ts) }) }
        catch (e) { console.warn('抽帧失败 t=' + ts, e) }
      }
      frames.length ? resolve(frames) : reject(new Error('无法提取帧，请检查视频格式'))
    })
    video.addEventListener('error', () => reject(new Error('视频加载失败，请确认为 mp4 格式')))
    video.load()
  })
}

function seekAndCapture(video, canvas, ctx, ts) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('seek 超时')), 5000)
    const onSeeked = () => {
      clearTimeout(timer)
      video.removeEventListener('seeked', onSeeked)
      try {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', 0.8).split(',')[1])
      } catch (e) { reject(e) }
    }
    video.addEventListener('seeked', onSeeked)
    video.currentTime = ts
  })
}

/**
 * 调用 OpenAI Vision API 分析视频关键帧
 */
export async function analyzeWithOpenAI(videoPath) {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY
  if (!apiKey) {
    throw new Error('未设置 OPENAI_API_KEY，请在 .env.local 中配置')
  }

  // Step 1：抽取关键帧
  let frames
  try {
    frames = await extractFramesFromVideo(videoPath, 4)
  } catch (e) {
    throw new Error('视频抽帧失败：' + e.message)
  }

  // Step 2：构建图片消息
  const imageContents = frames.map(frame => ({
    type: 'image_url',
    image_url: { url: `data:image/jpeg;base64,${frame.base64}`, detail: 'low' }
  }))

  // Step 3：调用 GPT-4o
  let response
  try {
    response = await uni.request({
      url: OPENAI_API_URL,
      method: 'POST',
      timeout: 60000,
      header: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      data: {
        model: 'gpt-4o',
        messages: [{
          role: 'user',
          content: [
            {
              type: 'text',
              text: `这是羽毛球比赛视频的 ${frames.length} 个关键帧（时间戳：${frames.map(f => f.timestamp.toFixed(1) + 's').join('、')}）。\n请分析每帧是否有击球动作，返回 JSON 数组格式：\n[{"timestamp":2.5,"action":"正手击球","confidence":0.9,"description":"选手正在挥拍"}]\n击球类型：正手击球、反手击球、扣杀、放网、挑球、防守。没有击球的帧不要包含。只返回 JSON 数组。`
            },
            ...imageContents
          ]
        }],
        max_tokens: 1024
      }
    })
  } catch (e) {
    throw new Error('网络请求失败：' + e.message)
  }

  if (response.statusCode !== 200) {
    const errMsg = response.data?.error?.message || response.statusCode
    throw new Error(`OpenAI API 错误: ${errMsg}`)
  }

  // Step 4：解析结果
  try {
    const content = response.data.choices[0].message.content
    const jsonMatch = content.match(/\[.*\]/s)
    if (!jsonMatch) throw new Error('模型未返回有效 JSON: ' + content)
    return JSON.parse(jsonMatch[0])
  } catch (e) {
    throw new Error('解析响应失败：' + e.message)
  }
}
