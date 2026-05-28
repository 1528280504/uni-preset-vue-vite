const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions'

const BUG_ANALYSIS_SYSTEM_PROMPT = `你是一名资深软件故障分析助手。你的任务是根据用户提供的问题描述、报错日志、代码片段、预期行为和已尝试内容，输出结构化的 bug 分析结果。

要求：
1. 只输出 JSON，不要输出 Markdown，不要输出解释性前言。
2. 结果必须包含这些顶级字段：
{
  "summary": "一句话总结问题",
  "severity": "low|medium|high|critical",
  "causes": [
    {
      "title": "原因标题",
      "probability": 0.0,
      "reasoning": "为什么怀疑这里"
    }
  ],
  "checks": [
    {
      "step": "如何验证",
      "expected": "预期看到什么"
    }
  ],
  "fixes": [
    {
      "title": "修复建议标题",
      "description": "最小修复方案",
      "tradeoff": "风险或代价"
    }
  ],
  "risks": ["风险提醒1", "风险提醒2"]
}
3. causes 最多 3 项，按概率从高到低排序。
4. checks 最多 5 项，优先给最低成本验证步骤。
5. fixes 最多 3 项，优先给最小改动方案。
6. probability 必须是 0 到 1 之间的小数。
7. 如果信息不足，也要基于已有信息尽量推断，并在 risks 中指出缺失信息。`

const BUG_FOLLOW_UP_SYSTEM_PROMPT = `你是一名继续追问型软件故障分析助手。你会基于已有 bug 分析结果和后续追问，给出更聚焦的解释。

只输出 JSON，格式必须为：
{
  "answer": "对追问的直接回答",
  "nextStep": "建议下一步做什么",
  "caution": "需要注意的风险或限制"
}

要求：
1. answer 要直接回答问题，不要重复完整历史。
2. nextStep 要尽量具体，可执行。
3. caution 如果没有明显风险，可简短说明“暂无额外风险提醒”。`

const TOOL_DEFINITIONS = [
  {
    type: 'function',
    function: {
      name: 'extract_error_signals',
      description: '从报错日志、现象和代码片段中提取关键信号、错误关键词和可疑方向',
      parameters: {
        type: 'object',
        properties: {
          errorLog: { type: 'string' },
          symptom: { type: 'string' },
          codeSnippet: { type: 'string' }
        },
        required: ['errorLog', 'symptom', 'codeSnippet']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'assess_bug_scope',
      description: '评估问题大致属于哪一类模块、严重程度倾向，以及当前缺失的关键信息',
      parameters: {
        type: 'object',
        properties: {
          stack: { type: 'string' },
          symptom: { type: 'string' },
          expectedBehavior: { type: 'string' },
          errorLog: { type: 'string' }
        },
        required: ['stack', 'symptom', 'expectedBehavior', 'errorLog']
      }
    }
  },
  {
    type: 'function',
    function: {
      name: 'generate_debug_checklist',
      description: '基于技术栈和报错信息，生成一个低成本的初步排查清单',
      parameters: {
        type: 'object',
        properties: {
          stack: { type: 'string' },
          errorLog: { type: 'string' },
          symptom: { type: 'string' }
        },
        required: ['stack', 'errorLog', 'symptom']
      }
    }
  }
]

function buildUserPrompt(payload) {
  return [
    `问题标题：${payload.issueTitle || '未提供'}`,
    `技术栈：${payload.stack || '未提供'}`,
    `问题现象：${payload.symptom || '未提供'}`,
    `报错日志：${payload.errorLog || '未提供'}`,
    `相关代码：${payload.codeSnippet || '未提供'}`,
    `预期行为：${payload.expectedBehavior || '未提供'}`,
    `已尝试内容：${payload.triedSteps || '未提供'}`
  ].join('\n\n')
}

function buildFollowUpPrompt(context) {
  return [
    `原始问题：${context.originalPrompt}`,
    `已有分析结果：${JSON.stringify(context.currentAnalysis, null, 2)}`,
    `历史追问：${JSON.stringify(context.followUps || [], null, 2)}`,
    `新的追问：${context.question}`
  ].join('\n\n')
}

function parseJsonFromContent(content) {
  const objectMatch = content.match(/\{[\s\S]*\}/)
  if (!objectMatch) {
    throw new Error('模型未返回有效 JSON 对象')
  }

  return JSON.parse(objectMatch[0])
}

function getOpenAIConfig() {
  const apiKey = import.meta.env.VITE_OPENAI_API_KEY
  if (!apiKey) {
    throw new Error('未设置 OPENAI_API_KEY，请在 .env.local 中配置 VITE_OPENAI_API_KEY')
  }

  return {
    apiKey,
    model: import.meta.env.VITE_OPENAI_TEXT_MODEL || 'gpt-4o-mini'
  }
}

function safeJsonParse(value) {
  try {
    return JSON.parse(value || '{}')
  } catch (error) {
    return {}
  }
}

function extractKeywords(text) {
  const keywords = []
  const normalized = (text || '').toLowerCase()
  const rules = [
    ['401', '鉴权 / token'],
    ['403', '权限'],
    ['404', '路由 / 资源地址'],
    ['500', '服务端异常'],
    ['undefined', '空值 / 数据未就绪'],
    ['null', '空对象'],
    ['timeout', '超时 / 网络'],
    ['network', '网络异常'],
    ['token', '登录态'],
    ['auth', '登录 / 权限'],
    ['route', '路由'],
    ['render', '渲染时机'],
    ['name', '数据字段读取']
  ]

  rules.forEach(([match, label]) => {
    if (normalized.includes(match)) {
      keywords.push(label)
    }
  })

  return [...new Set(keywords)]
}

const TOOL_HANDLERS = {
  extract_error_signals(args) {
    const keywords = extractKeywords(`${args.errorLog}\n${args.symptom}\n${args.codeSnippet}`)
    const suspiciousAreas = []
    const text = `${args.errorLog}\n${args.symptom}\n${args.codeSnippet}`.toLowerCase()

    if (text.includes('401') || text.includes('token') || text.includes('auth')) {
      suspiciousAreas.push('登录态 / 鉴权链路')
    }
    if (text.includes('undefined') || text.includes('null')) {
      suspiciousAreas.push('数据返回为空或读取时机不对')
    }
    if (text.includes('route') || text.includes('login')) {
      suspiciousAreas.push('路由守卫 / 跳转逻辑')
    }

    return {
      keywords,
      suspiciousAreas: suspiciousAreas.length ? suspiciousAreas : ['需要更多信息判断'],
      summary: '已提取初步错误信号'
    }
  },
  assess_bug_scope(args) {
    const allText = `${args.stack}\n${args.symptom}\n${args.expectedBehavior}\n${args.errorLog}`.toLowerCase()
    let category = '通用前端问题'
    if (allText.includes('401') || allText.includes('auth') || allText.includes('token')) {
      category = '鉴权 / 登录态问题'
    } else if (allText.includes('render') || allText.includes('undefined')) {
      category = '渲染时机 / 数据空值问题'
    } else if (allText.includes('network') || allText.includes('timeout')) {
      category = '网络 / 请求问题'
    }

    let severityHint = 'medium'
    if (allText.includes('critical') || allText.includes('生产')) {
      severityHint = 'high'
    }
    if (allText.includes('偶发') || allText.includes('有时')) {
      severityHint = 'medium'
    }

    const missingInfo = []
    if (!args.errorLog || args.errorLog === '未提供') missingInfo.push('缺少具体报错日志')
    if (!args.expectedBehavior || args.expectedBehavior === '未提供') missingInfo.push('缺少预期行为描述')

    return {
      category,
      severityHint,
      missingInfo
    }
  },
  generate_debug_checklist(args) {
    const text = `${args.stack}\n${args.errorLog}\n${args.symptom}`.toLowerCase()
    const checklist = [
      '确认问题是否稳定复现，并记录触发条件',
      '确认接口返回结构是否与前端读取字段一致'
    ]

    if (text.includes('vue') || text.includes('react')) {
      checklist.push('检查组件渲染时机与异步数据是否存在竞态')
    }
    if (text.includes('401') || text.includes('token') || text.includes('auth')) {
      checklist.push('检查 token 是否写入成功、读取位置是否一致、过期逻辑是否提前触发')
    }
    if (text.includes('route') || text.includes('login')) {
      checklist.push('检查路由守卫是否把临时空状态误判为未登录')
    }

    return {
      checklist: checklist.slice(0, 5)
    }
  }
}

async function requestOpenAI(data) {
  const { apiKey } = getOpenAIConfig()

  const response = await uni.request({
    url: OPENAI_API_URL,
    method: 'POST',
    timeout: 60000,
    header: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    data
  })

  if (response.statusCode !== 200) {
    const errorMessage = response.data?.error?.message || `请求失败（${response.statusCode}）`
    throw new Error(errorMessage)
  }

  return response.data
}

async function runToolEnhancedMessages(messages, finalResponseFormat = { type: 'json_object' }) {
  const { model } = getOpenAIConfig()

  const firstPass = await requestOpenAI({
    model,
    messages,
    tools: TOOL_DEFINITIONS,
    tool_choice: 'auto',
    temperature: 0.2,
    max_tokens: 1400
  })

  const assistantMessage = firstPass?.choices?.[0]?.message
  if (!assistantMessage) {
    throw new Error('模型未返回有效消息')
  }

  const usedTools = []
  const nextMessages = [...messages]

  if (assistantMessage.tool_calls?.length) {
    nextMessages.push(assistantMessage)

    assistantMessage.tool_calls.forEach((toolCall) => {
      const toolName = toolCall.function?.name
      const handler = TOOL_HANDLERS[toolName]
      const args = safeJsonParse(toolCall.function?.arguments)
      const toolResult = handler ? handler(args) : { error: `未知工具：${toolName}` }

      if (toolName) {
        usedTools.push(toolName)
      }

      nextMessages.push({
        role: 'tool',
        tool_call_id: toolCall.id,
        content: JSON.stringify(toolResult)
      })
    })

    const secondPass = await requestOpenAI({
      model,
      messages: nextMessages,
      temperature: 0.2,
      max_tokens: 1600,
      response_format: finalResponseFormat
    })

    const finalContent = secondPass?.choices?.[0]?.message?.content
    if (!finalContent) {
      throw new Error('模型未返回最终内容')
    }

    return {
      content: finalContent,
      usedTools
    }
  }

  return {
    content: assistantMessage.content,
    usedTools
  }
}

function normalizeBugAnalysis(result, meta = {}) {
  return {
    summary: result.summary || '未能生成总结',
    severity: ['low', 'medium', 'high', 'critical'].includes(result.severity)
      ? result.severity
      : 'medium',
    causes: Array.isArray(result.causes) ? result.causes.slice(0, 3) : [],
    checks: Array.isArray(result.checks) ? result.checks.slice(0, 5) : [],
    fixes: Array.isArray(result.fixes) ? result.fixes.slice(0, 3) : [],
    risks: Array.isArray(result.risks) ? result.risks.slice(0, 5) : [],
    meta
  }
}

function normalizeFollowUp(result, meta = {}) {
  return {
    answer: result.answer || '未生成回答',
    nextStep: result.nextStep || '建议继续补充更多上下文后再分析',
    caution: result.caution || '暂无额外风险提醒',
    meta
  }
}

export async function analyzeBugWithAI(payload) {
  const messages = [
    { role: 'system', content: BUG_ANALYSIS_SYSTEM_PROMPT },
    { role: 'user', content: buildUserPrompt(payload) }
  ]

  const { content, usedTools } = await runToolEnhancedMessages(messages)
  return normalizeBugAnalysis(parseJsonFromContent(content), { usedTools })
}

export async function analyzeBugFollowUpWithAI(context) {
  const messages = [
    { role: 'system', content: BUG_FOLLOW_UP_SYSTEM_PROMPT },
    { role: 'user', content: buildFollowUpPrompt(context) }
  ]

  const { content, usedTools } = await runToolEnhancedMessages(messages)
  return normalizeFollowUp(parseJsonFromContent(content), { usedTools })
}
