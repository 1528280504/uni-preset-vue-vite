# TS 基础易错点

这份笔记不是概念罗列，而是按“最容易写错的地方”整理。

## 1. 类型推断不是万能

TypeScript 会推断类型，但推断结果只对“当前上下文”负责，不会替你表达长期约束。

容易错的写法：

```ts
const list = []
list.push(1)
list.push('2')
```

这类代码的问题不是“能不能跑”，而是你放弃了约束。真实项目里，空数组、空对象、`null` 初始值最容易让推断变弱。

更稳的写法：

```ts
const list: number[] = []
```

结论：
能明确就明确，尤其是返回值、空数组、空对象、接口数据。

## 2. `interface` 和 `type` 都能定义对象，但不完全一样

常见误区是把两者理解成完全等价。

更实用的区分方式：

- `interface` 更适合描述“对象结构”以及后续可能扩展的协议
- `type` 更适合联合类型、交叉类型、函数类型、字面量类型别名

例如：

```ts
interface User {
  id: string
  name: string
}

type Status = 'idle' | 'loading' | 'success' | 'error'
```

结论：
定义对象形状优先考虑 `interface`，做类型组合优先考虑 `type`。

## 3. 联合类型不是“随便混着用”

联合类型表示“这个值可能是几种类型之一”，不是“同时具备几种类型”。

```ts
type ApiState = 'idle' | 'loading' | 'success' | 'error'
type Value = string | number
```

一旦是联合类型，你在使用前就要先收窄。

错误思路：

```ts
function formatValue(value: string | number) {
  return value.toFixed(2)
}
```

正确思路：

```ts
function formatValue(value: string | number) {
  if (typeof value === 'number') {
    return value.toFixed(2)
  }

  return value.trim()
}
```

结论：
联合类型的重点不是“能写出来”，而是“后续怎么安全使用”。

## 4. 交叉类型是“合并要求”，不是“二选一”

```ts
type WithId = { id: string }
type WithTimestamps = { createdAt: string; updatedAt: string }
type Entity = WithId & WithTimestamps
```

`Entity` 必须同时满足两边要求。

容易错的点：

- 把交叉类型当成联合类型理解
- 忽略属性冲突

例如：

```ts
type A = { value: string }
type B = { value: number }
type C = A & B
```

这里不是“字符串或数字”，而是产生冲突，通常会变成不可用类型。

## 5. 类型收窄是 TS 真正开始有用的地方

你写 TS 不是为了给变量贴标签，而是为了在分支里让编辑器知道“这里到底是什么”。

常用收窄方式：

- `typeof`
- `Array.isArray`
- `in`
- 判空
- 字面量判等

例如：

```ts
type Result = { ok: true; data: string[] } | { ok: false; error: string }

function handleResult(result: Result) {
  if (result.ok) {
    return result.data.length
  }

  return result.error
}
```

这是非常常见也非常实用的模式。

## 6. 函数类型要关注输入和输出，不要只写参数

很多人只给参数写类型，不写返回值。短期能省事，长期容易把错误放过。

```ts
function sum(a: number, b: number): number {
  return a + b
}
```

如果函数逻辑稍复杂，建议显式写返回值，尤其是：

- 导出的函数
- 工具函数
- 异步函数
- 有多个分支的函数

## 7. 可选属性不等于“这个字段一定存在，只是可能为空”

```ts
interface UserProfile {
  name: string
  avatar?: string
}
```

`avatar?: string` 的意思是“这个属性可能根本不存在”。

它和下面不是一回事：

```ts
interface UserProfile {
  avatar: string | null
}
```

区别是：

- `avatar?: string` 表示属性可缺失
- `avatar: string | null` 表示属性一定有，但值可能是 `null`

这是接口定义里最常见的混淆点之一。

## 8. `readonly` 约束的是“不能重新赋值”，不是深冻结

```ts
interface Todo {
  readonly id: string
  title: string
}
```

这表示 `id` 不能被重新赋值，但如果某个属性本身是对象，`readonly` 默认不是深层递归保护。

所以你要明确自己想保护的是：

- 引用不变
- 还是整个对象结构都不可变

## 9. 接口返回数据不要偷懒写 `any`

`any` 最大的问题不是“不严谨”，而是它会让后面所有使用点都失去类型约束。

接口数据至少要定义：

- 顶层对象结构
- 枚举值范围
- 数组元素结构
- 哪些字段可能缺失

如果暂时不确定，可以先写 `unknown`，再逐步收窄，而不是直接写 `any`。

## 10. 先写对业务模型，再写对语法

TypeScript 学习初期最容易把注意力放在语法技巧上，比如泛型、工具类型、复杂嵌套。
但基础期最重要的是先把下面三件事写清楚：

1. 这个值是什么
2. 它可能有哪些状态
3. 使用前需要怎样收窄

如果这三件事清楚了，很多 TS 写法自然就顺了。

## 我这周重点搞清楚的 5 个点

1. `interface` 和 `type` 不该混着随便选，定义对象协议和做类型组合是两个不同场景。
2. 联合类型声明以后，真正的关键是后续收窄，否则很多属性和方法都不能安全访问。
3. 可选属性 `?` 和 `T | null` 不是一回事，一个是“可能没有这个字段”，一个是“字段一定有但值可能为空”。
4. 交叉类型 `&` 是叠加约束，不是二选一；属性冲突时反而会让类型不可用。
5. 类型推断适合简单场景，但空数组、空对象、接口数据、导出函数仍然应显式标注。
