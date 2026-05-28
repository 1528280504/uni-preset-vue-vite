/**
 * 视频分析服务
 * 支持多种 AI API 进行击球动作识别
 */

import { analyzeWithOpenAI } from './apis/openai'
import { analyzeWithGoogleVideoIntelligence } from './apis/googleVideoIntelligence'

// 配置 API 密钥（从环境变量读取）
const API_CONFIG = {
  openai: {
    apiKey: import.meta.env.VITE_OPENAI_API_KEY || '',
    enabled: true
  },
  googleVideoIntelligence: {
    apiKey: import.meta.env.VITE_GOOGLE_API_KEY || '',
    enabled: false
  }
}

/**
 * 主分析函数 - 调用 AI API 识别击球动作
 * @param {string} videoPath - 视频文件路径
 * @returns {Promise<Array>} 击球动作列表
 */
export async function analyzeVideoWithAI(videoPath) {
  if (!videoPath) {
    throw new Error('视频路径不能为空')
  }

  // 优先使用 OpenAI Vision API
  if (API_CONFIG.openai.enabled && API_CONFIG.openai.apiKey) {
    return await analyzeWithOpenAI(videoPath)
  }

  // 备选方案：Google Video Intelligence
  if (API_CONFIG.googleVideoIntelligence.enabled && API_CONFIG.googleVideoIntelligence.apiKey) {
    return await analyzeWithGoogleVideoIntelligence(videoPath)
  }

  throw new Error('未配置任何 AI API。请设置 VITE_OPENAI_API_KEY 或 VITE_GOOGLE_API_KEY')
}

/**
 * 本地视频帧提取（备选方案）
 * 当 API 不可用时，可以使用本地模型进行基础分析
 */
export async function extractVideoFrames(videoPath, interval = 0.5) {
  // 这是一个占位符，实际实现需要使用 FFmpeg 或类似工具
  console.log('提取视频帧:', videoPath, '间隔:', interval)
  return []
}
