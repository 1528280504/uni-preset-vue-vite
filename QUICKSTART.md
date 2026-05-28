# 羽毛球视频分析工具 - 快速开始指南

## 📱 功能概览

这是一个基于 UniApp 的最小化羽毛球视频分析工具，核心功能：

- ✅ **视频上传** - 从相册或摄像头选择视频
- ✅ **AI 击球识别** - 自动识别击球动作和时间点
- ✅ **时间轴展示** - 可视化显示所有击球时刻
- ✅ **数据导出** - 复制时间点或导出为 CSV/FFmpeg 命令

## 🚀 5 分钟快速开始

### 第一步：克隆并安装

```bash
cd /Users/luoxinyue/Desktop/学习/AI相关/GitHub项目/uni-preset-vue-vite
npm install
```

### 第二步：配置 API 密钥

复制 `.env.local.example` 为 `.env.local`：

```bash
cp .env.local.example .env.local
```

编辑 `.env.local`，填入你的 API 密钥：

```env
VITE_OPENAI_API_KEY=sk-your-actual-key-here
```

### 第三步：启动开发服务器

```bash
npm run dev:h5
```

浏览器会自动打开 `http://localhost:5173`

### 第四步：使用应用

1. 点击 **"选择视频"** 按钮
2. 从相册选择一个羽毛球视频（最长 5 分钟）
3. 点击 **"开始分析"** 按钮
4. 等待 AI 分析完成（通常 30-60 秒）
5. 查看识别结果，点击时间点可跳转到视频对应位置
6. 点击 **"导出时间点"** 复制结果

## 🔑 API 密钥获取

### OpenAI Vision API（推荐）

最简单的方案，支持直接视频分析。

**步骤：**
1. 访问 https://platform.openai.com/api-keys
2. 登录或注册 OpenAI 账户
3. 点击 "Create new secret key"
4. 复制密钥到 `.env.local`

**费用：** 按 token 计费，约 $0.01-0.05 per minute

### Google Video Intelligence API

专业的视频分析服务，支持更多功能。

**步骤：**
1. 访问 https://console.cloud.google.com
2. 创建新项目
3. 搜索 "Video Intelligence API" 并启用
4. 创建服务账户密钥
5. 复制密钥到 `.env.local`

**费用：** 按分钟计费，约 $0.10-0.25 per minute

## 📁 项目结构

```
src/
├── pages/
│   └── index/
│       └── index.vue              # 主页面（UI + 交互）
├── utils/
│   ├── videoAnalysis.js           # 核心分析服务
│   ├── videoSegmentation.js       # 视频切段工具
│   └── apis/
│       ├── openai.js              # OpenAI 集成
│       └── googleVideoIntelligence.js  # Google 集成
├── config/
│   └── index.js                   # 应用配置
└── App.vue
```

## 🎯 核心代码解析

### 1. 主页面 (`index.vue`)

处理用户交互：
- 视频选择
- 分析触发
- 结果展示

### 2. 分析服务 (`videoAnalysis.js`)

```javascript
import { analyzeVideoWithAI } from '@/utils/videoAnalysis'

// 调用 AI 分析
const results = await analyzeVideoWithAI(videoPath)
// 返回: [{ timestamp, action, confidence, description }, ...]
```

### 3. OpenAI 集成 (`apis/openai.js`)

使用 GPT-4 Vision 模型分析视频：
- 读取视频文件
- 转换为 base64
- 发送到 OpenAI API
- 解析 JSON 响应

### 4. 切段工具 (`videoSegmentation.js`)

生成切段配置：
```javascript
import { generateSegments, exportAsFFmpegCommands } from '@/utils/videoSegmentation'

const segments = generateSegments(results, videoDuration, padding = 1)
const ffmpegCmds = exportAsFFmpegCommands(segments, 'input.mp4')
```

## 🔧 自定义配置

### 修改识别提示词

编辑 `src/utils/apis/openai.js` 中的 prompt：

```javascript
text: `分析这个羽毛球视频，识别所有击球动作。
// 修改这里的提示词来改变识别行为
`
```

### 调整最小置信度

编辑 `src/config/index.js`：

```javascript
analysis: {
  minConfidence: 0.7  // 改为 0.8 或 0.6
}
```

### 修改切段缓冲时间

编辑 `src/config/index.js`：

```javascript
segmentation: {
  padding: 1  // 改为 0.5 或 2
}
```

## 📊 API 响应格式

AI 返回的击球识别结果格式：

```json
[
  {
    "timestamp": 2.5,
    "action": "正手击球",
    "confidence": 0.95,
    "description": "强有力的正手击球"
  },
  {
    "timestamp": 5.2,
    "action": "反手击球",
    "confidence": 0.88,
    "description": "反手防守击球"
  }
]
```

## 🐛 常见问题

### Q: "未配置任何 API"
**A:** 检查 `.env.local` 文件是否存在且包含有效的 API 密钥。重启开发服务器。

### Q: 分析超时
**A:** 视频过长或网络不稳定。尝试使用更短的视频（< 2 分钟）。

### Q: API 返回错误
**A:** 
- 检查 API 密钥是否正确
- 验证 API 配额是否充足
- 检查网络连接

### Q: 识别准确度不高
**A:** 
- 确保视频清晰度足够
- 尝试调整 prompt 中的提示词
- 使用更长的视频片段

## 🚀 下一步优化

### 短期（1-2 周）
- [ ] 添加本地姿态识别（MediaPipe）
- [ ] 实现视频切段导出功能
- [ ] 添加批量处理支持

### 中期（1 个月）
- [ ] 集成数据库存储分析结果
- [ ] 添加分析历史记录
- [ ] 支持自定义动作标签

### 长期（2-3 个月）
- [ ] 训练专用的羽毛球识别模型
- [ ] 添加实时视频分析
- [ ] 支持多人追踪

## 📚 相关资源

- [UniApp 官方文档](https://uniapp.dcloud.io/)
- [OpenAI Vision API](https://platform.openai.com/docs/guides/vision)
- [Google Video Intelligence](https://cloud.google.com/video-intelligence/docs)
- [MediaPipe Pose](https://google.github.io/mediapipe/solutions/pose.html)

## 💡 技术栈

- **前端框架**: Vue 3 + UniApp
- **构建工具**: Vite
- **AI 服务**: OpenAI Vision / Google Video Intelligence
- **视频处理**: FFmpeg（可选）

## 📝 许可证

MIT

---

**需要帮助？** 查看 `ENV_SETUP.md` 获取详细的环境配置说明。
