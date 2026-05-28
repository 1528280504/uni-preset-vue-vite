export type Severity = 'low' | 'medium' | 'high' | 'critical'

export interface BugCause {
  title: string
  probability: number
  reasoning: string
}

export interface BugCheck {
  step: string
  expected: string
}

export interface BugFix {
  title: string
  description: string
  tradeoff: string
}

export interface BugAnalysisResult {
  summary: string
  severity: Severity
  causes: BugCause[]
  checks: BugCheck[]
  fixes: BugFix[]
  risks: string[]
}

export interface FollowUpResponse {
  answer: string
  nextStep: string
  caution: string
}

export interface BugAnalysisPayload {
  issueTitle?: string
  stack?: string
  symptom?: string
  errorLog?: string
  codeSnippet?: string
  expectedBehavior?: string
  triedSteps?: string
}

export interface BugRecordMeta {
  readonly id: string
  createdAt: string
  updatedAt?: string
  source: 'manual' | 'demo' | 'history'
}

export type BugRecord = BugRecordMeta & {
  payload: BugAnalysisPayload
  result: BugAnalysisResult
  followUps?: FollowUpResponse[]
}

export function normalizeSeverity(value: string): Severity {
  if (value === 'low' || value === 'medium' || value === 'high' || value === 'critical') {
    return value
  }

  return 'medium'
}

export function summarizeBug(result: BugAnalysisResult): string {
  return `${result.severity.toUpperCase()}: ${result.summary}`
}

export function printFollowUp(response: FollowUpResponse | string): string {
  if (typeof response === 'string') {
    return response.trim()
  }

  return `${response.answer} 下一步：${response.nextStep}`
}
