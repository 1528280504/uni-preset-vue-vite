# 第 1 周：TypeScript 基础补全

目标：把 TS 从“会用”补到“系统理解”。

这周不做整仓迁移，只做两类事情：

1. 用真实项目里的 `JS` 工具函数做一次手动 `JS -> TS` 改造。
2. 给真实接口返回数据补一份完整类型定义。

## 本周文件

- `notes/ts-basics-easy-mistakes.md`
- `examples/videoSegmentation.ts`
- `examples/bug-analysis-types.ts`

## 建议学习顺序

1. 先读 `notes/ts-basics-easy-mistakes.md`
2. 再看 `examples/videoSegmentation.ts`
3. 最后看 `examples/bug-analysis-types.ts`
4. 自己再脱离示例，手写一遍

## 本周重点

- TS 基本类型
- 类型推断
- `interface` vs `type`
- 联合类型
- 交叉类型
- 类型收窄
- 函数类型
- 可选属性
- 只读属性

## 你这周要交付的输出

1. 你自己的一篇笔记：`TS 基础易错点`
2. 记录 5 个你之前模糊、现在搞清楚的点

## 建议的 5 天安排

### Day 1

- 通读笔记
- 理解 `type`、`interface`、联合类型、交叉类型

### Day 2

- 手抄 `examples/videoSegmentation.ts`
- 对照原始 `src/utils/videoSegmentation.js` 看每个类型是怎么补出来的

### Day 3

- 手抄 `examples/bug-analysis-types.ts`
- 重点理解接口嵌套、字面量联合类型、可选字段

### Day 4

- 不看示例，自己重新写一遍两个文件
- 把你写错的点记到笔记里

### Day 5

- 输出你自己的总结
- 整理 5 个“以前模糊、现在搞清楚”的点

## 练习要求

- 不要只看懂，要手写
- 不要一上来依赖编辑器自动提示
- 每补一个类型，都回答两个问题：
  `这个值是什么结构？` 和 `这个结构未来会不会变化？`

## 额外说明

这些文件目前是学习材料，不接入项目构建。
原因是当前仓库还没有完整的 TypeScript 工程配置。
