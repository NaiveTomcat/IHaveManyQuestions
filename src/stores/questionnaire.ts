import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { QuestionnaireData, QuestionnaireState, QuestionAnswer, SubsectionResult, AnswerValue } from '../types'

export const useQuestionnaireStore = defineStore('questionnaire', () => {
  const questionnaireData = ref<QuestionnaireData | null>(null)
  const state = ref<QuestionnaireState>({
    currentSubsectionIndex: 0,
    currentQuestionIndex: 0,
    answers: new Map(),
    reversedQuestions: new Set(),
    completed: false,
    overallStart: undefined,
    overallEnd: undefined,
    subsectionStartTimes: new Map(),
    subsectionDurations: new Map(),
  })
  const sessionId = ref<string>('')

  // Computed
  const currentSubsection = computed(() => {
    if (!questionnaireData.value) return null
    return questionnaireData.value.subsections[state.value.currentSubsectionIndex]
  })

  const currentQuestion = computed(() => {
    if (!currentSubsection.value) return null
    // Questions always in original order, never shuffled
    return currentSubsection.value.questions[state.value.currentQuestionIndex]
  })

  const currentQuestionActualIndex = computed(() => {
    // Since questions are never shuffled, the actual index is the same as current index
    return state.value.currentQuestionIndex
  })

  const isLastQuestionInSubsection = computed(() => {
    if (!currentSubsection.value) return false
    return state.value.currentQuestionIndex >= currentSubsection.value.questions.length - 1
  })

  const isLastSubsection = computed(() => {
    if (!questionnaireData.value) return false
    return state.value.currentSubsectionIndex >= questionnaireData.value.subsections.length - 1
  })

  // Methods
  function initializeQuestionnaire(data: QuestionnaireData) {
    questionnaireData.value = data
    sessionId.value = `session-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`

    // reset timing
    state.value.overallStart = undefined
    state.value.overallEnd = undefined
    state.value.subsectionStartTimes = new Map()
    state.value.subsectionDurations = new Map()

    // Decide Likert reverse states up front so the rendered title can use them immediately.
    data.subsections.forEach((subsection, subsectionIndex) => {
      subsection.questions.forEach((question, questionIndex) => {
        if (question.type === 'likert' && question.question_reverse !== undefined) {
          const shouldReverse = Math.random() > 0.5
          markQuestionReversed(questionIndex, subsectionIndex, shouldReverse)
        }
      })
    })
  }

  function startOverallTimer() {
    state.value.overallStart = Date.now()
    state.value.overallEnd = undefined
  }

  function endOverallTimer() {
    state.value.overallEnd = Date.now()
  }

  function startSubsectionTimer(subsectionIndex: number) {
    if (!state.value.subsectionStartTimes) state.value.subsectionStartTimes = new Map()
    state.value.subsectionStartTimes.set(subsectionIndex, Date.now())
  }

  function endSubsectionTimer(subsectionIndex: number) {
    if (!state.value.subsectionStartTimes) return
    const start = state.value.subsectionStartTimes.get(subsectionIndex)
    if (!start) return
    const durationMs = Date.now() - start
    if (!state.value.subsectionDurations) state.value.subsectionDurations = new Map()
    state.value.subsectionDurations.set(subsectionIndex, durationMs)
    state.value.subsectionStartTimes.delete(subsectionIndex)
  }

  function setAnswer(questionIndex: number, subsectionIndex: number, answer: AnswerValue) {
    const key = `${subsectionIndex}-${questionIndex}`
    state.value.answers.set(key, answer)
  }

  function markQuestionReversed(questionIndex: number, subsectionIndex: number, isReversed: boolean) {
    const key = `${subsectionIndex}-${questionIndex}`
    if (isReversed) {
      state.value.reversedQuestions.add(key)
    } else {
      state.value.reversedQuestions.delete(key)
    }
  }

  function isQuestionReversed(questionIndex: number, subsectionIndex: number): boolean {
    const key = `${subsectionIndex}-${questionIndex}`
    return state.value.reversedQuestions.has(key)
  }

  function getAnswer(questionIndex: number, subsectionIndex: number): AnswerValue | undefined {
    const key = `${subsectionIndex}-${questionIndex}`
    return state.value.answers.get(key)
  }

  function nextQuestion() {
    if (!currentSubsection.value) return
    
    if (state.value.currentQuestionIndex < currentSubsection.value.questions.length - 1) {
      state.value.currentQuestionIndex++
    }
  }

  function previousQuestion() {
    if (state.value.currentQuestionIndex > 0) {
      state.value.currentQuestionIndex--
    }
  }

  function nextSubsection() {
    if (!questionnaireData.value) return
    
    if (state.value.currentSubsectionIndex < questionnaireData.value.subsections.length - 1) {
      state.value.currentSubsectionIndex++
      state.value.currentQuestionIndex = 0
    }
  }

  function previousSubsection() {
    if (state.value.currentSubsectionIndex > 0) {
      state.value.currentSubsectionIndex--
      if (currentSubsection.value) {
        state.value.currentQuestionIndex = currentSubsection.value.questions.length - 1
      }
    }
  }

  function completeQuestionnaire() {
    state.value.completed = true
  }

  function buildResponse() {
    if (!questionnaireData.value) return null

    const allAnswers: QuestionAnswer[] = []
    const subsectionResults: SubsectionResult[] = []

    questionnaireData.value.subsections.forEach((subsection, subIndex) => {
      const subsectionAnswers: QuestionAnswer[] = []
      let totalScore = 0

      // Questions are always in original order
      subsection.questions.forEach((question, qIndex) => {
        const answer = state.value.answers.get(`${subIndex}-${qIndex}`)
        
        const questionAnswer: QuestionAnswer = {
          questionIndex: qIndex,
          subsectionIndex: subIndex,
          question: question.question,
          questionType: question.type,
          answer: answer !== undefined ? answer : null,
        }

        // Calculate score for likert questions
        if (question.type === 'likert' && typeof answer === 'number') {
          const isReversed = isQuestionReversed(qIndex, subIndex)
          questionAnswer.score = isReversed ? (question.options as number) + 1 - answer : answer
          questionAnswer.isReversed = isReversed
          totalScore += questionAnswer.score
        }

        subsectionAnswers.push(questionAnswer)
        allAnswers.push(questionAnswer)
      })

      const subsectionResult: SubsectionResult = {
        subsectionIndex: subIndex,
        type: subsection.type,
        answers: subsectionAnswers,
      }

      // attach duration if available (in seconds)
      if (state.value.subsectionDurations && state.value.subsectionDurations.has(subIndex)) {
        const ms = state.value.subsectionDurations.get(subIndex) as number
        subsectionResult.durationSeconds = +(ms / 1000).toFixed(2)
      }

      if (subsection.type === 'scale') {
        subsectionResult.totalScore = totalScore
        if (subsection.result_mapping) {
          const mapping = subsection.result_mapping.find(
            m => totalScore >= m.range[0] && totalScore <= m.range[1]
          )
          if (mapping) {
            subsectionResult.scaleResult = mapping.result
          }
        }
      }

      subsectionResults.push(subsectionResult)
    })

    // compute total duration
    let totalDurationSeconds: number | undefined = undefined
    if (state.value.overallStart && state.value.overallEnd) {
      totalDurationSeconds = Math.round((state.value.overallEnd - state.value.overallStart) / 1000)
    } else if (state.value.subsectionDurations) {
      let sum = 0
      for (const v of state.value.subsectionDurations.values()) sum += v
      totalDurationSeconds = +(sum / 1000).toFixed(2)
    }

    return {
      timestamp: new Date().toISOString(),
      subsectionResults,
      allAnswers,
      totalDurationSeconds,
    }
  }

  function resetQuestionnaire() {
    state.value = {
      currentSubsectionIndex: 0,
      currentQuestionIndex: 0,
      answers: new Map(),
      reversedQuestions: new Set(),
      completed: false,
      overallStart: undefined,
      overallEnd: undefined,
      subsectionStartTimes: new Map(),
      subsectionDurations: new Map(),
    }
    questionnaireData.value = null
    sessionId.value = ''
  }

  return {
    // State
    questionnaireData,
    state,
    sessionId,
    
    // Computed
    currentSubsection,
    currentQuestion,
    currentQuestionActualIndex,
    isLastQuestionInSubsection,
    isLastSubsection,
    
    // Methods
    initializeQuestionnaire,
    startOverallTimer,
    endOverallTimer,
    startSubsectionTimer,
    endSubsectionTimer,
    setAnswer,
    getAnswer,
    markQuestionReversed,
    isQuestionReversed,
    nextQuestion,
    previousQuestion,
    nextSubsection,
    previousSubsection,
    completeQuestionnaire,
    buildResponse,
    resetQuestionnaire,
  }
})
