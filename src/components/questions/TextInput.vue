<template>
  <div class="space-y-4">
    <textarea
      v-model="textInput"
      @input="handleChange"
      :placeholder="question.question"
      rows="6"
      class="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none resize-none"
    ></textarea>
    <p class="text-sm text-gray-500">
      {{ textInput.length }} 个字符
    </p>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useQuestionnaireStore } from '../../stores/questionnaire'
import { TextQuestion } from '../../types'

const props = defineProps<{
  question: TextQuestion
  questionIndex: number
  subsectionIndex: number
}>()

const emit = defineEmits<{
  answer: []
}>()

const store = useQuestionnaireStore()
const textInput = ref('')

function handleChange() {
  store.setAnswer(props.questionIndex, props.subsectionIndex, textInput.value || null)
  emit('answer')
}

// Load existing answer on mount
onMounted(() => {
  const stored = store.getAnswer(props.questionIndex, props.subsectionIndex)
  if (stored && typeof stored === 'string') {
    textInput.value = stored
  } else {
    textInput.value = ''
  }
})

// Watch for external changes (when navigating between questions)
watch(() => store.state.currentQuestionIndex, () => {
  const stored = store.getAnswer(props.questionIndex, props.subsectionIndex)
  if (stored && typeof stored === 'string') {
    textInput.value = stored
  } else {
    textInput.value = ''
  }
})
</script>
