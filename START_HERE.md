# 🏸 羽毛球视频分析工具 - 开始使用

欢迎！这是一个完整的、可立即使用的羽毛球视频分析工具。

## ⚡ 30 秒快速开始

```bash
# 1. 安装依赖
npm install

# 2. 配置 API 密钥
cp .env.local.example .env.local
# 编辑 .env.local，填入你的 OpenAI API 密钥

# 3. 启动
npm run dev:h5

# 4. 打开浏览器访问 http://localhost:5173
```

## 📖 文档导航

根据你的需求选择相应的文档：

### 🆕 新用户
- **[QUICKSTART.md](./QUICKSTART.md)** - 5 分钟快速开始指南
- **[ENV_SETUP.md](./ENV_SETUP.md)** - API 密钥配置

### 👨‍💻 开发者
- **[README.md](./README.md)** - 完整项目说明
- **[EXAMPLES.md](./EXAMPLES.md)** - 代码使用示例
- **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - 项目架构详解

### 🚀 运维/部署
- **[DEPLOYMENT.md](./DEPLOYMENT.md)** - 构建和部署指南

### 📋 其他
- **[FILE_MANIFEST.md](./FILE_MANIFEST.md)** - 项目文件清单

## 🎯 核心功能

✅ **视频上传** - 从相册或摄像头选择视频  
✅ **AI 识别** - 自动识别击球动作和时间点  
✅ **数据导出** - CSV、JSON、FFmpeg、纯文本  
✅ **视频切段** - 根据击球点自动生成切段  
✅ **统计分析** - 击球类型分布和置信度统计  

## 🔑 获取 API 密钥

### OpenAI Vision API（推荐）

1. 访问 https://platform.openai.com/api-keys
2. 登录或注册
3. 点击 "Create new secret key"
4. 复制密钥到 `.env.local`

```env
VITE_OPENAI_API_KEY=sk-your-key-here
```

**费用：** 约 $0.01-0.05 per minute

### Google Video Intelligence API（可选）

1. 访问 https://console.cloud.google.com
2. 创建项目
3. 启用 Video Intelligence API
4. 创建服务账户密钥
5. 复制到 `.env.local`

```env
VITE_GOOGLE_API_KEY=your-key-here
```

**费用：** 约 $0.10-0.25 per minute

## 📁 项目结构

```
src/
├── pages/
│   ├── index/index.vue              # 主页面 - 视频分析
│   └── advanced/advanced.vue        # 高级功能 - 切段和导出
├── utils/
│   ├── videoAnalysis.js             # 核心分析服务
│   ├── videoSegmentation.js         # 视频切段工具
│   └── apis/
│       ├── openai.js                # OpenAI 集成
│       └── googleVideoIntelligence.js  # Google 集成
└── config/
    └── index.js                     # 应用配置
```

## 🚀 使用流程

1. **上传视频** - 点击"选择视频"按钮
2. **开始分析** - 点击"开始分析"按钮
3. **查看结果** - 等待 AI 分析完成
4. **导出数据** - 选择导出格式

## 🐛 常见问题

### Q: "未配置任何 API"
**A:** 检查 `.env.local` 文件是否存在且包含有效的 API 密钥。重启开发服务器。

### Q: 分析超时
**A:** 尝试使用更短的视频（< 2 分钟）或检查网络连接。

### Q: 识别准确度不高
**A:** 确保视频清晰度足够，光线条件良好。

## 📚 技术栈

- Vue 3 + UniApp + Vite
- OpenAI Vision API / Google Video Intelligence
- 现代化 UI 设计

## 💡 下一步

- 查看 [QUICKSTART.md](./QUICKSTART.md) 了解详细步骤
- 查看 [EXAMPLES.md](./EXAMPLES.md) 学习代码使用
- 查看 [DEPLOYMENT.md](./DEPLOYMENT.md) 了解部署方式

## 📞 需要帮助？

- 查看相关文档
- 检查浏览器控制台错误
- 验证 API 密钥和网络连接

---

**版本：** 1.0.0  
**状态：** ✅ 生产就绪  
**创建日期：** 2026-03-17

**现在就开始吧！** 🚀
