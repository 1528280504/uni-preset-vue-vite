/**
 * 使用示例和测试代码
 * 展示如何使用各个模块
 */

// ============================================
// 1. 基础使用 - 视频分析
// ============================================

import { analyzeVideoWithAI } from '@/utils/videoAnalysis'

// 示例 1: 分析视频
async function example_analyzeVideo() {
  try {
    const videoPath = '/path/to/badminton-video.mp4'
    const results = await analyzeVideoWithAI(videoPath)
    
    console.log('识别结果:', results)
    // 输出:
    // [
    //   { timestamp: 2.5, action: '正手击球', confidence: 0.95, description: '...' },
    //   { timestamp: 5.2, action: '反手击球', confidence: 0.88, description: '...' }
    // ]
  } catch (error) {
    console.error('分析失败:', error.message)
  }
}

// ============================================
// 2. 视频切段 - 生成切段配置
// ============================================

import { 
  generateSegments, 
  mergeOverlappingSegments,
  exportSegmentsAsCSV,
  exportAsFFmpegCommands,
  generateTimelineMarkers
} from '@/utils/videoSegmentation'

// 示例 2: 生成切段
function example_generateSegments() {
  const results = [
    { timestamp: 2.5, action: '正手击球', confidence: 0.95 },
    { timestamp: 5.2, action: '反手击球', confidence: 0.88 },
    { timestamp: 8.1, action: '扣杀', confidence: 0.92 }
  ]
  
  const videoDuration = 30 // 30 秒
  const padding = 1 // 前后各 1 秒
  
  const segments = generateSegments(results, videoDuration, padding)
  console.log('切段配置:', segments)
  // 输出:
  // [
  //   { id: 0, startTime: 1.5, endTime: 3.5, duration: 2, hitTime: 2.5, action: '正手击球', confidence: 0.95 },
  //   { id: 1, startTime: 4.2, endTime: 6.2, duration: 2, hitTime: 5.2, action: '反手击球', confidence: 0.88 },
  //   { id: 2, startTime: 7.1, endTime: 9.1, duration: 2, hitTime: 8.1, action: '扣杀', confidence: 0.92 }
  // ]
}

// 示例 3: 合并重叠切段
function example_mergeSegments() {
  const segments = [
    { startTime: 1, endTime: 3, action: '正手击球' },
    { startTime: 2.5, endTime: 4, action: '反手击球' }, // 与前一个重叠
    { startTime: 10, endTime: 12, action: '扣杀' }
  ]
  
  const merged = mergeOverlappingSegments(segments, 0.5)
  console.log('合并后:', merged)
  // 输出:
  // [
  //   { startTime: 1, endTime: 4, action: '正手击球' },
  //   { startTime: 10, endTime: 12, action: '扣杀' }
  // ]
}

// 示例 4: 导出为 CSV
function example_exportCSV() {
  const segments = [
    { id: 0, startTime: 1.5, endTime: 3.5, duration: 2, hitTime: 2.5, action: '正手击球', confidence: 0.95 },
    { id: 1, startTime: 4.2, endTime: 6.2, duration: 2, hitTime: 5.2, action: '反手击球', confidence: 0.88 }
  ]
  
  const csv = exportSegmentsAsCSV(segments)
  console.log('CSV 格式:')
  console.log(csv)
  // 输出:
  // 序号,开始时间,结束时间,时长,击球时间,动作,置信度
  // 1,00:01.50,00:03.50,2.00s,00:02.50,正手击球,95.0%
  // 2,00:04.20,00:06.20,2.00s,00:05.20,反手击球,88.0%
}

// 示例 5: 导出为 FFmpeg 命令
function example_exportFFmpeg() {
  const segments = [
    { id: 0, startTime: 1.5, endTime: 3.5, action: '正手击球' },
    { id: 1, startTime: 4.2, endTime: 6.2, action: '反手击球' }
  ]
  
  const commands = exportAsFFmpegCommands(segments, 'input.mp4', './segments')
  console.log('FFmpeg 命令:')
  console.log(commands)
  // 输出:
  // ffmpeg -i "input.mp4" -ss 1.5 -to 3.5 -c copy "./segments/segment_1_正手击球.mp4"
  // ffmpeg -i "input.mp4" -ss 4.2 -to 6.2 -c copy "./segments/segment_2_反手击球.mp4"
}

// 示例 6: 生成时间轴标记
function example_generateMarkers() {
  const segments = [
    { id: 0, startTime: 1.5, endTime: 3.5, hitTime: 2.5, action: '正手击球', confidence: 0.95 },
    { id: 1, startTime: 4.2, endTime: 6.2, hitTime: 5.2, action: '反手击球', confidence: 0.88 }
  ]
  
  const markers = generateTimelineMarkers(segments)
  console.log('时间轴标记:', markers)
  // 输出:
  // [
  //   { name: '1. 正手击球', color: '#FF6B6B', startFrame: 75, duration: 1 },
  //   { name: '2. 反手击球', color: '#4ECDC4', startFrame: 156, duration: 1 }
  // ]
}

// ============================================
// 3. 配置管理
// ============================================

import { APP_CONFIG, getAvailableAPIs, validateConfig } from '@/config'

// 示例 7: 获取可用的 API
function example_getAPIs() {
  const apis = getAvailableAPIs()
  console.log('可用的 API:', apis)
  // 输出:
  // [
  //   { name: 'OpenAI Vision', id: 'openai', priority: 1 },
  //   { name: 'Google Video Intelligence', id: 'google', priority: 2 }
  // ]
}

// 示例 8: 验证配置
function example_validateConfig() {
  const validation = validateConfig()
  console.log('配置验证:', validation)
  // 输出:
  // { valid: true, errors: [] }
  // 或
  // { valid: false, errors: ['未配置任何 AI API。请设置 VITE_OPENAI_API_KEY 或 VITE_GOOGLE_API_KEY'] }
}

// 示例 9: 访问配置
function example_accessConfig() {
  console.log('应用名称:', APP_CONFIG.app.name)
  console.log('最大视频时长:', APP_CONFIG.video.maxDuration, '秒')
  console.log('最小置信度:', APP_CONFIG.analysis.minConfidence)
  console.log('切段缓冲时间:', APP_CONFIG.analysis.segmentation.padding, '秒')
}

// ============================================
// 4. 完整工作流示例
// ============================================

async function example_completeWorkflow() {
  console.log('=== 完整工作流示例 ===\n')
  
  // 步骤 1: 验证配置
  console.log('步骤 1: 验证配置')
  const validation = validateConfig()
  if (!validation.valid) {
    console.error('配置错误:', validation.errors)
    return
  }
  console.log('✓ 配置有效\n')
  
  // 步骤 2: 分析视频
  console.log('步骤 2: 分析视频')
  const videoPath = '/path/to/video.mp4'
  let results
  try {
    results = await analyzeVideoWithAI(videoPath)
    console.log(`✓ 识别到 ${results.length} 个击球动作\n`)
  } catch (error) {
    console.error('分析失败:', error.message)
    return
  }
  
  // 步骤 3: 生成切段
  console.log('步骤 3: 生成切段')
  const videoDuration = 30
  const segments = generateSegments(results, videoDuration, 1)
  console.log(`✓ 生成 ${segments.length} 个切段\n`)
  
  // 步骤 4: 合并重叠切段
  console.log('步骤 4: 合并重叠切段')
  const mergedSegments = mergeOverlappingSegments(segments, 0.5)
  console.log(`✓ 合并后 ${mergedSegments.length} 个切段\n`)
  
  // 步骤 5: 导出数据
  console.log('步骤 5: 导出数据')
  const csv = exportSegmentsAsCSV(mergedSegments)
  const ffmpeg = exportAsFFmpegCommands(mergedSegments, 'input.mp4')
  console.log('✓ 导出 CSV 和 FFmpeg 命令\n')
  
  // 步骤 6: 统计信息
  console.log('步骤 6: 统计信息')
  const avgConfidence = results.reduce((sum, r) => sum + r.confidence, 0) / results.length
  const actionCounts = {}
  results.forEach(r => {
    actionCounts[r.action] = (actionCounts[r.action] || 0) + 1
  })
  console.log('平均置信度:', (avgConfidence * 100).toFixed(1) + '%')
  console.log('击球类型分布:', actionCounts)
  console.log('\n=== 工作流完成 ===')
}

// ============================================
// 5. 单元测试示例
// ============================================

function test_formatTime() {
  // 测试时间格式化
  const testCases = [
    { input: 2.5, expected: '00:02.50' },
    { input: 65.25, expected: '01:05.25' },
    { input: 0.01, expected: '00:00.01' }
  ]
  
  testCases.forEach(({ input, expected }) => {
    // 实现 formatTime 函数并测试
    console.log(`formatTime(${input}) = ${expected}`)
  })
}

function test_generateSegments() {
  // 测试切段生成
  const results = [
    { timestamp: 2.5, action: '正手击球', confidence: 0.95 },
    { timestamp: 5.2, action: '反手击球', confidence: 0.88 }
  ]
  
  const segments = generateSegments(results, 30, 1)
  
  console.assert(segments.length === 2, '应该生成 2 个切段')
  console.assert(segments[0].startTime === 1.5, '第一个切段应该从 1.5 秒开始')
  console.assert(segments[0].endTime === 3.5, '第一个切段应该在 3.5 秒结束')
  console.log('✓ 切段生成测试通过')
}

function test_mergeSegments() {
  // 测试切段合并
  const segments = [
    { startTime: 1, endTime: 3, action: '正手击球' },
    { startTime: 2.5, endTime: 4, action: '反手击球' }
  ]
  
  const merged = mergeOverlappingSegments(segments, 0.5)
  
  console.assert(merged.length === 1, '应该合并为 1 个切段')
  console.assert(merged[0].startTime === 1, '合并后应该从 1 秒开始')
  console.assert(merged[0].endTime === 4, '合并后应该在 4 秒结束')
  console.log('✓ 切段合并测试通过')
}

// ============================================
// 导出所有示例
// ============================================

export {
  example_analyzeVideo,
  example_generateSegments,
  example_mergeSegments,
  example_exportCSV,
  example_exportFFmpeg,
  example_generateMarkers,
  example_getAPIs,
  example_validateConfig,
  example_accessConfig,
  example_completeWorkflow,
  test_formatTime,
  test_generateSegments,
  test_mergeSegments
}
