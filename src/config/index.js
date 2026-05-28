/**
 * 应用配置文件
 */

export const APP_CONFIG = {
  // 应用信息
  app: {
    name: '羽毛球视频分析',
    version: '1.0.0',
    description: '自动识别击球动作的视频分析工具'
  },

  // 视频配置
  video: {
    maxDuration: 300, // 最长 5 分钟
    maxSize: 100 * 1024 * 1024, // 100MB
    supportedFormats: ['mp4', 'mov', 'avi', 'mkv'],
    frameRate: 30
  },

  // API 配置
  api: {
    openai: {
      enabled: !!import.meta.env.VITE_OPENAI_API_KEY,
      model: 'gpt-4-vision-preview',
      timeout: 60000, // 60 秒
      maxTokens: 1024
    },
    googleVideoIntelligence: {
      enabled: !!import.meta.env.VITE_GOOGLE_API_KEY,
      timeout: 120000, // 120 秒
      features: ['OBJECT_TRACKING', 'PERSON_DETECTION', 'ACTION_RECOGNITION']
    }
  },

  // 分析配置
  analysis: {
    // 击球类型
    actionTypes: [
      { label: '正手击球', value: 'forehand_stroke' },
      { label: '反手击球', value: 'backhand_stroke' },
      { label: '扣杀', value: 'smash' },
      { label: '放网', value: 'drop_shot' },
      { label: '挑球', value: 'lob' },
      { label: '防守', value: 'defense' }
    ],

    // 最小置信度阈值
    minConfidence: 0.7,

    // 切段配置
    segmentation: {
      padding: 1, // 每段前后缓冲时间（秒）
      minGap: 0.5 // 合并重叠切段的最小间隔
    }
  },

  // UI 配置
  ui: {
    theme: 'dark', // 'light' 或 'dark'
    animationDuration: 300, // 毫秒
    toastDuration: 2000
  }
}

/**
 * 获取可用的 API 列表
 */
export function getAvailableAPIs() {
  const apis = []

  if (APP_CONFIG.api.openai.enabled) {
    apis.push({
      name: 'OpenAI Vision',
      id: 'openai',
      priority: 1
    })
  }

  if (APP_CONFIG.api.googleVideoIntelligence.enabled) {
    apis.push({
      name: 'Google Video Intelligence',
      id: 'google',
      priority: 2
    })
  }

  return apis.sort((a, b) => a.priority - b.priority)
}

/**
 * 验证配置
 */
export function validateConfig() {
  const errors = []

  if (!APP_CONFIG.api.openai.enabled && !APP_CONFIG.api.googleVideoIntelligence.enabled) {
    errors.push('未配置任何 AI API。请设置 VITE_OPENAI_API_KEY 或 VITE_GOOGLE_API_KEY')
  }

  return {
    valid: errors.length === 0,
    errors
  }
}
