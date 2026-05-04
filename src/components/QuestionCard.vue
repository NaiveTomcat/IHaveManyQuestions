<template>
  <div class="bg-white rounded-lg shadow-lg p-8">
    <!-- Question Text -->
    <div class="mb-8">
      <h2 class="text-2xl font-bold text-gray-900 mb-4">
        {{ displayedQuestionText }}
      </h2>
      <p v-if="isOptional" class="text-sm text-orange-600">
        ※ 此题为可选项，可以跳过
      </p>
    </div>

    <!-- Question Type Component -->
    <div class="mb-8">
      <SingleChoiceComponent
        v-if="question.type === 'sc'"
        :question="question as any"
        :questionIndex="questionIndex"
        :subsectionIndex="subsectionIndex"
        @answer="handleAnswer"
      />
      <MultiChoiceComponent
        v-else-if="question.type === 'mc'"
        :question="question as any"
        :questionIndex="questionIndex"
        :subsectionIndex="subsectionIndex"
        @answer="handleAnswer"
      />
      <LikertComponent
        v-else-if="question.type === 'likert'"
        :question="question as any"
        :questionIndex="questionIndex"
        :subsectionIndex="subsectionIndex"
        @answer="handleAnswer"
      />
      <TextInputComponent
        v-else-if="question.type === 'text'"
        :question="question as any"
        :questionIndex="questionIndex"
        :subsectionIndex="subsectionIndex"
        @answer="handleAnswer"
      />
    </div>

    <!-- Feedback -->
    <!-- <div v-if="answered" class="bg-green-50 border border-green-200 rounded-lg p-4">
      <p class="text-green-700 font-semibold">✓ 您的答案已保存</p>
    </div> -->
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Question, AnswerValue } from '../types'
import SingleChoiceComponent from './questions/SingleChoice.vue'
import MultiChoiceComponent from './questions/MultiChoice.vue'
import LikertComponent from './questions/Likert.vue'
import TextInputComponent from './questions/TextInput.vue'
import { useQuestionnaireStore } from '../stores/questionnaire'

interface Props {
  question: Question
  questionIndex: number
  subsectionIndex: number
  isOptional?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  isOptional: false,
})

const emit = defineEmits<{
  answer: [questionType: Question['type']]
}>()

const store = useQuestionnaireStore()

const displayedQuestionText = computed(() => {
  if (props.question.type === 'likert') {
    const isReversed = store.isQuestionReversed(props.questionIndex, props.subsectionIndex)
    return isReversed && props.question.question_reverse ? props.question.question_reverse : props.question.question
  }

  return props.question.question
})

const answered = computed(() => {
  const answer = store.getAnswer(props.questionIndex, props.subsectionIndex)
  return answer !== undefined && answer !== null && answer !== ''
})

function handleAnswer() {
  emit('answer', props.question.type)
}
</script>
