# Memory - 2026-05-25 - AI 产品经理 & 动作识别小程序

## 1) 今日目标（仅与本主题相关）

- 用户目标 A：应聘五育顺福“羽毛球 AI 产品经理”岗位，准备更匹配的简历与表达材料。
- 用户目标 B：启动并推进“健身动作识别小程序”MVP，从产品定义到原型页面，再到深蹲识别 PoC 技术路线和实现骨架。

---

## 2) 用户背景（今天会话里新增/确认）

- 每周打羽毛球 4 次。
- 健身约 2 年。
- 羽毛球从 0 基础开始，且请过教练。
- 会拍自己的打球视频复盘。
- 曾思考“为什么市面上缺少羽毛球视频 AI 分析产品”，并动手尝试过相关方向。

---

## 3) 已完成的求职材料（AI 产品经理方向）

### 3.1 简历与附页文件

- 羽毛球 AI 产品经理版简历（完整版）  
  `/Users/luoxinyue/Downloads/骆鑫玥_羽毛球AI产品经理版简历.pdf`  
  `/Users/luoxinyue/Downloads/骆鑫玥_羽毛球AI产品经理版简历.md`

- 1 页精简版简历（招聘软件/微信直发）  
  `/Users/luoxinyue/Downloads/骆鑫玥_羽毛球AI产品经理版简历_1页精简版.pdf`  
  `/Users/luoxinyue/Downloads/骆鑫玥_羽毛球AI产品经理版简历_1页精简版.md`

- 附页：《我对羽毛球 AI 产品的理解》  
  `/Users/luoxinyue/Downloads/骆鑫玥_我对羽毛球AI产品的理解.md`

### 3.2 面试/沟通材料

- 已产出 Boss 私聊 CEO 的开场白优化版本（偏自然表达、强调大众用户视角）。
- 已给出对方回复“主要面向大众健身”后的跟进回复话术优化。

---

## 4) 已完成的公司与岗位认知（本主题）

- 重点公司：五育顺福体育科技（杭州）有限公司。
- 公开产品认知要点（会话内结论）：
  - 方向为 AI + 体育 + 数据分析 + 大众健身。
  - 提及羽毛球 AI 运动大脑 `DaZi`、`HT-V` 视觉分析引擎等公开信息。
  - 产品价值核心不是“识别本身”，而是把专业分析转成大众用户能理解、能执行、能持续使用的反馈。

---

## 5) 已完成的 3 份面试准备材料

以下 3 份材料已生成并复制到下载目录：

1. 《我对五育顺福当前产品的理解》  
   `/Users/luoxinyue/Downloads/我对五育顺福当前产品的理解.md`

2. 《大众羽毛球用户的学练测痛点》  
   `/Users/luoxinyue/Downloads/大众羽毛球用户的学练测痛点.md`

3. 《健身动作识别小程序_MVP方案》  
   `/Users/luoxinyue/Downloads/健身动作识别小程序_MVP方案.md`

---

## 6) 动作识别小程序：产品定义与原型进展

### 6.1 产品蓝图（已落地）

- 文档：`/Users/luoxinyue/Desktop/学习/AI相关/GitHub项目/uni-preset-vue-vite/fitness_motion_product_blueprint.md`
- 内容包含：
  - 产品定位（大众健身“学-练-测”）
  - 目标用户
  - MVP 功能边界
  - 页面结构
  - 信息架构
  - 流程图（Mermaid）
  - 指标与优先级

### 6.2 技术路线说明（已落地）

- 文档：`/Users/luoxinyue/Desktop/学习/AI相关/GitHub项目/uni-preset-vue-vite/fitness_motion_tech_route.md`
- 关键决策：
  - 第一版真实识别 PoC 先走 H5（MediaPipe Pose），优先验证产品价值与反馈闭环。
  - 后续再迁移到小程序“上传视频 + 云端分析”的更稳路线。
  - 第一动作选择深蹲（高频、规则清晰、易验证）。

---

## 7) 动作识别小程序：已实现页面与代码

### 7.1 路由与页面骨架（已完成）

- 路由配置：`src/pages.json` 已切换为“动作智练”MVP结构。
- 页面：
  - 首页：`src/pages/index/index.vue`
  - 动作库：`src/pages/actions/index.vue`
  - 动作详情：`src/pages/action-detail/index.vue`
  - 拍摄/上传：`src/pages/record/index.vue`
  - 结果页：`src/pages/result/index.vue`
  - 历史记录：`src/pages/history/index.vue`
  - 我的：`src/pages/profile/index.vue`
  - 深蹲识别 PoC：`src/pages/squat-poc/index.vue`

### 7.2 数据与分析模块（已完成）

- 动作数据：`src/utils/fitness/actions.js`
- 本地历史记录存储：`src/utils/fitness/storage.js`
- 模拟分析（MVP过渡）：`src/utils/fitness/mockAnalysis.js`
- 姿态引擎（H5 PoC）：`src/utils/fitness/poseEngine.js`
- 深蹲规则分析：`src/utils/fitness/squatAnalyzer.js`

### 7.3 当前可跑通闭环

- 学：动作详情（标准动作/常见错误）
- 练：拍摄或上传视频
- 测：结果页输出关键问题与建议
- 记录：历史记录查看与二次复盘

---

## 8) 构建与运行状态（今日）

- `npm run build:h5` 已通过（新增页面与路由构建成功）。
- 开发服务已成功启动过：`npm run dev:h5`，本地地址为 `http://localhost:5173/`（当时会话中可访问）。

---

## 9) 当前产品阶段结论

- 已从“想法”进入“可演示原型 + 技术 PoC 骨架”阶段。
- 当前属于 MVP 第一阶段：重点验证“反馈是否可理解、用户是否愿意二次使用”。
- 真实识别能力已开始接入，但仍需进一步跑通和校准（尤其是识别质量、反馈可信度、边界处理）。

---

## 10) 下一会话建议起点（可直接延续）

建议在新会话直接从以下任务继续：

1. 跑通深蹲 PoC 真视频测试（H5），修正关键点识别失败场景。
2. 优化结果页反馈文案，减少“参数化表达”，强化“下一步怎么改”。
3. 增加训练趋势卡（最近 3 次评分变化 + 关键问题变化）。
4. 设计“动作纠错建议模板”以支持多动作扩展（深蹲 -> 俯卧撑/平板支撑）。

