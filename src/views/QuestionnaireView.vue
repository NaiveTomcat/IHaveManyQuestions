<template>
  <div class="bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
    <div class="max-w-4xl mx-auto">
      <!-- Questionnaire Intro Page (global intro shown first) -->
      <div v-if="showQuestionnaireIntro && questionnaireData?.intro" class="bg-white rounded-lg shadow-md p-8 mb-8">
        <h1 class="text-3xl font-bold mb-6 text-center text-gray-900">
          {{ questionnaireData?.intro.split('\n')[0] }}
        </h1>
        <div class="prose prose-lg max-w-none text-gray-700 whitespace-pre-wrap mb-8">
          {{ questionnaireData?.intro.split('\n').slice(1).join('\n') }}
        </div>
        <div class="text-center mb-8">
          <p class="text-sm text-gray-500">
            共 {{ questionnaireData?.subsections.length }} 部分
          </p>
        </div>
        <button
          @click="dismissQuestionnaireIntro"
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition"
        >
          开始填写
        </button>
      </div>

      <!-- Intro Section (subsection intro) -->
      <div v-else-if="!subsectionStarted && currentSubsection" class="bg-white rounded-lg shadow-md p-8 mb-8">
        <template v-if="currentSubsectionIndex === 0">
          <h1 class="text-3xl font-bold mb-6 text-center text-gray-900">
            {{ getSubsectionTitle(currentSubsection.intro) }}
          </h1>
          <div class="prose prose-lg max-w-none text-gray-700 whitespace-pre-wrap mb-8">
            {{ currentSubsection.intro }}
          </div>
          <div class="text-center mb-8">
            <p class="text-sm text-gray-500">
              部分 {{ currentSubsectionIndex + 1 }} / {{ questionnaireData?.subsections.length }}
            </p>
          </div>
        </template>
        <template v-else>
          <h1 class="text-3xl font-bold mb-6 text-center text-gray-900">
            {{ getSubsectionTitle(currentSubsection.intro) }}
          </h1>
          <div class="prose prose-lg max-w-none text-gray-700 whitespace-pre-wrap mb-8">
            {{ getSubsectionBody(currentSubsection.intro) }}
          </div>
          <div class="text-center mb-8">
            <p class="text-sm text-gray-500">
              部分 {{ currentSubsectionIndex + 1 }} / {{ questionnaireData?.subsections.length }}
            </p>
          </div>
        </template>
        <button
          @click="startSubsection"
          class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-lg transition"
        >
          开始填写
        </button>
      </div>

      <!-- Main Questionnaire Section -->
      <div v-else-if="currentSubsection && currentQuestion">
        <!-- Progress Bar -->
        <div class="mb-8">
          <div class="flex justify-between items-center mb-2">
            <span class="text-sm text-gray-600">
              第 {{ currentQuestionIndex + 1 }} / {{ currentSubsection.questions.length }} 题
            </span>
            <span class="text-sm text-gray-600">
              部分 {{ currentSubsectionIndex + 1 }} / {{ questionnaireData?.subsections.length }}
            </span>
          </div>
          <div class="w-full bg-gray-200 rounded-full h-2">
            <div
              class="bg-blue-600 h-2 rounded-full transition-all duration-300"
              :style="{ width: `${(currentQuestionIndex + 1) / currentSubsection.questions.length * 100}%` }"
            ></div>
          </div>
        </div>

        <!-- Question Card Container -->
        <div class="flex items-center justify-center min-h-[500px]">
          <div class="w-full max-w-2xl">
            <QuestionCard
              :question="currentQuestion"
              :questionIndex="currentQuestionActualIndex"
              :subsectionIndex="currentSubsectionIndex"
              :isOptional="currentQuestion.optional || false"
              @answer="handleAnswer"
            />
          </div>
        </div>

        <!-- Navigation Buttons -->
        <div class="flex gap-4 mt-8 justify-between">
          <button
            @click="previousQuestion"
            :disabled="currentQuestionIndex === 0"
            class="bg-gray-300 hover:bg-gray-400 disabled:bg-gray-200 text-gray-800 font-bold py-2 px-6 rounded-lg transition"
          >
            上一题
          </button>
          
          <button
            v-if="!isLastQuestionInSubsection"
            @click="nextQuestion"
            :disabled="!isCurrentQuestionAnswered"
            class="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            下一题
          </button>
          
          <button
            v-else
            @click="completeSubsection"
            :disabled="!isCurrentQuestionAnswered"
            class="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            完成本部分
          </button>
        </div>
      </div>

    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { useQuestionnaireStore } from '../stores/questionnaire'
import QuestionCard from '../components/QuestionCard.vue'

const store = useQuestionnaireStore()
const subsectionStarted = ref(false)
const showQuestionnaireIntro = ref(true)

const questionnaireData = computed(() => store.questionnaireData)
const currentSubsectionIndex = computed(() => store.state.currentSubsectionIndex)
const currentQuestionIndex = computed(() => store.state.currentQuestionIndex)
const currentSubsection = computed(() => store.currentSubsection)
const currentQuestion = computed(() => store.currentQuestion)
const currentQuestionActualIndex = computed(() => store.currentQuestionActualIndex)
const isLastQuestionInSubsection = computed(() => store.isLastQuestionInSubsection)
const isLastSubsection = computed(() => store.isLastSubsection)

// Check if current required question has been answered
const isCurrentQuestionAnswered = computed(() => {
  if (!currentQuestion.value) return true
  // If question is optional, always allow moving forward
  if (currentQuestion.value.optional) return true
  // If required, check if answer exists
  const answer = store.getAnswer(currentQuestionActualIndex.value, currentSubsectionIndex.value)
  return answer !== undefined
})

function startSubsection() {
  subsectionStarted.value = true
  // start timing for this subsection (if available)
  if (typeof (store as any).startSubsectionTimer === 'function') {
    (store as any).startSubsectionTimer(currentSubsectionIndex.value)
  }
}

function dismissQuestionnaireIntro() {
  showQuestionnaireIntro.value = false
  // start overall questionnaire timer when user proceeds past global intro (if available)
  if (typeof (store as any).startOverallTimer === 'function') {
    (store as any).startOverallTimer()
  }
}

function getSubsectionTitle(intro: string) {
  return intro.split('\n')[0] || intro
}

function getSubsectionBody(intro: string) {
  const lines = intro.split('\n').slice(1).join('\n').trim()
  return lines || intro
}

function handleAnswer(questionType: 'sc' | 'mc' | 'likert' | 'text') {
  // Auto-move only for click-based questions; multi-choice and text should stay put
  if (questionType !== 'mc' && questionType !== 'text' && !store.isLastQuestionInSubsection) {
    setTimeout(() => {
      store.nextQuestion()
    }, 300)
  }
}

function nextQuestion() {
  store.nextQuestion()
}

function previousQuestion() {
  store.previousQuestion()
}

function completeSubsection() {
  if (isLastSubsection.value) {
    submitQuestionnaire()
    return
  }

  // end timing for this subsection (if available)
  if (typeof (store as any).endSubsectionTimer === 'function') {
    (store as any).endSubsectionTimer(currentSubsectionIndex.value)
  }

  store.nextSubsection()
  subsectionStarted.value = false
}

async function submitQuestionnaire() {
  // end timing for current subsection if running
  if (typeof (store as any).endSubsectionTimer === 'function') {
    (store as any).endSubsectionTimer(currentSubsectionIndex.value)
  }
  // end overall timer (if available)
  if (typeof (store as any).endOverallTimer === 'function') {
    (store as any).endOverallTimer()
  }

  store.completeQuestionnaire()
  const response = store.buildResponse()
  console.log('问卷提交结果:', response)

  // Get questionnaire name from URL query
  const params = new URLSearchParams(window.location.search)
  const questionnaireName = params.get('questionnaire') || 'general'

  // Submit to API
  try {
    const res = await fetch(`/api/submit?questionnaire=${encodeURIComponent(questionnaireName)}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(response),
    })

    if (!res.ok) {
      console.error('提交失败:', res.statusText)
      alert('问卷提交失败，请重试')
      return
    }

    const result = await res.json()
    console.log('提交成功:', result)
  } catch (error) {
    console.error('提交出错:', error)
    alert('问卷提交出错，请重试')
  }
}
</script>
