# 主题：AI 工作流建立

目标：不是“会问 AI”，而是形成固定方法。

这套材料继续基于当前仓库里的真实代码，不做脱离项目的抽象练习。
练习主模块选用：

- `src/utils/apis/bugAnalysis.js`
- `src/pages/bug-agent/index.vue`

## 你这一阶段要建立的能力

1. 用 AI 快速理解陌生代码
2. 用 AI 生成初稿，再由你手动重构
3. 用 AI 辅助写测试、文档、日报、复盘
4. 判断 AI 输出是否可靠
5. 知道哪些工作适合交给 AI，哪些不适合

## 本阶段文件

- `notes/ai-front-end-workflow.md`
- `templates/prompts.md`
- `examples/bug-analysis-module-breakdown.md`
- `examples/tech-plan-draft.md`
- `examples/retrospective-draft.md`

## 建议学习顺序

1. 先读 `notes/ai-front-end-workflow.md`
2. 再看 `examples/bug-analysis-module-breakdown.md`
3. 然后看 `templates/prompts.md`
4. 最后看技术方案和复盘示例

## 实践任务

### 任务 1：让 AI 解释旧模块结构

对象：`src/utils/apis/bugAnalysis.js`

要求：

- 让 AI 解释模块职责、关键函数、数据流、风险点
- 你自己再手动复述一遍，不允许直接照抄

### 任务 2：让 AI 生成需求初稿，你手动改造

建议需求：

- 为 `AI Bug 分析助手` 增加“分析结果导出 Markdown”功能

要求：

- 先让 AI 产出需求初稿
- 你再手动补充边界、异常流程、存储方式、验收标准

### 任务 3：让 AI 帮你写技术方案

对象：围绕 `bug-agent` 模块新增一个小能力

要求：

- 先让 AI 出技术方案初稿
- 你亲自修正模块边界、状态流转、失败处理、是否需要抽工具函数

### 任务 4：让 AI 帮你写复盘

要求：

- 复盘必须基于你真的做过的修改或练习
- 不允许只写“今天学了很多、AI 很强”这种空话

## 最终输出

你要写一份自己的《AI 前端工作流》，至少包含：

1. 我在哪些环节用 AI
2. 我如何 review
3. 我怎么避免低质量输出

## 建议节奏

### Day 1

- 建立自己的 AI 使用边界
- 学会用 AI 解释陌生代码

### Day 2

- 学会让 AI 生成初稿
- 学会自己收口、删冗余、补约束

### Day 3

- 学会让 AI 辅助写技术方案和复盘

### Day 4

- 建立 review 清单
- 明确哪些任务可交给 AI，哪些必须自己兜底

### Day 5

- 输出你自己的《AI 前端工作流》

## 原则

- AI 先提速，不先替你做判断
- AI 可以给初稿，关键决策必须由你确认
- 凡是进入代码库的内容，都要经过人工 review
