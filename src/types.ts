// Question Types
export type QuestionType = 'sc' | 'mc' | 'likert' | 'text'
export type SubsectionType = 'plain' | 'scale'

export interface LikertOption {
  value: number
  label: string
}

export interface BaseQuestion {
  type: QuestionType
  question: string
  optional?: boolean
}

export interface SingleChoiceQuestion extends BaseQuestion {
  type: 'sc'
  options: string[]
  include_arb_input?: boolean
  arb_input_hint?: string
  shuffle?: boolean
}

export interface MultiChoiceQuestion extends BaseQuestion {
  type: 'mc'
  options: string[]
  include_arb_input?: boolean
  arb_input_hint?: string
  shuffle?: boolean
}

export interface LikertQuestion extends BaseQuestion {
  type: 'likert'
  question_reverse?: string
  options: number
  shuffle?: boolean
}

export interface TextQuestion extends BaseQuestion {
  type: 'text'
}

export type Question = SingleChoiceQuestion | MultiChoiceQuestion | LikertQuestion | TextQuestion

export interface ResultMapping {
  range: [number, number]
  result: string
}

export interface Subsection {
  type: SubsectionType
  intro: string
  questions: Question[]
  result_mapping?: ResultMapping[]
}

export interface QuestionnaireData {
  intro: string
  subsections: Subsection[]
}

// Answer and Response Types
export type AnswerValue = string | string[] | number | null

export interface QuestionAnswer {
  questionIndex: number
  subsectionIndex: number
  question: string
  questionType: QuestionType
  answer: AnswerValue
  score?: number // For likert questions
  isReversed?: boolean // For reversed likert questions
}

export interface SubsectionResult {
  subsectionIndex: number
  type: SubsectionType
  answers: QuestionAnswer[]
  totalScore?: number
  scaleResult?: string
  durationSeconds?: number
}

export interface QuestionnaireResponse {
  timestamp: string
  subsectionResults: SubsectionResult[]
  allAnswers: QuestionAnswer[]
  totalDurationSeconds?: number
}

// UI State
export interface QuestionnaireState {
  currentSubsectionIndex: number
  currentQuestionIndex: number
  answers: Map<string, AnswerValue>
  reversedQuestions: Set<string> // Track which likert questions show reverse version
  completed: boolean
  overallStart?: number
  overallEnd?: number
  subsectionStartTimes?: Map<number, number>
  subsectionDurations?: Map<number, number>
}

export interface ScaleResult {
  subsectionIndex: number
  score: number
  result: string
}
