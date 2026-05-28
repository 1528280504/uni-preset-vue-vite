# 羽毛球视频分析工具 - 环境配置

## 快速开始

### 1. 安装依赖
```bash
npm install
```

### 2. 配置 API 密钥

在项目根目录创建 `.env.local` 文件：

```env
# OpenAI Vision API（推荐）
VITE_OPENAI_API_KEY=sk-your-api-key-here

# Google Video Intelligence API（可选）
VITE_GOOGLE_API_KEY=your-google-api-key-here
```

### 3. 运行开发服务器

```bash
npm run dev:h5
```

## API 配置指南

### OpenAI Vision API（推荐方案）

**优点：**
- 支持直接视频分析
- 准确度高
- 响应快速

**获取 API 密钥：**
1. 访问 https://platform.openai.com/api-keys
2. 创建新的 API 密钥
3. 复制到 `.env.local`

**费用：**
- 按 token 计费
- 视频分析约 $0.01-0.05 per minute

### Google Video Intelligence API

**优点：**
- 专门的视频分析服务
- 支持姿态识别
- 可检测多种动作

**获取 API 密钥：**
1. 访问 Google Cloud Console
2. 创建项目
3. 启用 Video Intelligence API
4. 创建服务账户密钥

**费用：**
- 按分钟计费
- 约 $0.10-0.25 per minute

## 功能说明

### 核心功能

1. **视频上传**
   - 支持从相册或摄像头选择
   - 最长支持 5 分钟视频

2. **击球识别**
   - 自动识别击球动作
   - 返回时间戳和置信度
   - 支持多种击球类型

3. **时间点导出**
   - 复制到剪贴板
   - 支持后续编辑

### 识别的击球类型

- 正手击球
- 反手击球
- 扣杀
- 放网
- 挑球
- 防守

## 项目结构

```
src/
├── pages/
│   └── index/
│       └── index.vue          # 主页面
├── utils/
│   ├── videoAnalysis.js       # 核心分析服务
│   └── apis/
│       ├── openai.js          # OpenAI 集成
│       └── googleVideoIntelligence.js  # Google 集成
└── App.vue
```

## 开发指南

### 添加新的 API 支持

1. 在 `src/utils/apis/` 创建新文件
2. 实现 `analyze` 函数
3. 在 `videoAnalysis.js` 中注册

### 自定义识别逻辑

编辑 `src/utils/apis/openai.js` 中的 prompt，调整识别参数。

## 故障排除

### "未配置任何 API"
- 检查 `.env.local` 文件是否存在
- 确保 API 密钥正确
- 重启开发服务器

### "无法读取视频文件"
- 检查视频格式是否支持（MP4、MOV）
- 确保文件大小不超过限制

### API 返回错误
- 检查网络连接
- 验证 API 密钥有效性
- 查看 API 配额使用情况

## 下一步优化

1. **本地模型支持**
   - 集成 MediaPipe 进行本地姿态识别
   - 减少 API 调用

2. **视频切段**
   - 自动按击球点切割视频
   - 导出切段视频

3. **批量处理**
   - 支持多个视频同时分析
   - 生成分析报告

4. **数据持久化**
   - 保存分析结果
   - 历史记录管理
