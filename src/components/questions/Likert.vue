<template>
  <div class="space-y-4">
    <!-- Likert Scale Display -->
    <div class="grid gap-2" :style="{ gridTemplateColumns: `repeat(${question.options}, minmax(0, 1fr))` }">
      <button
        v-for="i in question.options"
        :key="i"
        @click="selectOption(i)"
        class="flex w-full flex-col items-center justify-start rounded-lg border-2 p-4 transition cursor-pointer min-h-24"
        :class="[
          selectedOption === i
            ? 'border-blue-500 bg-blue-100'
            : 'border-gray-300 bg-white hover:border-blue-400',
          getScaleColor(i)
        ]"
      >
        <div class="w-full text-2xl font-bold mb-2 text-center">{{ i }}</div>
        <div class="w-full text-xs text-gray-600 text-center whitespace-normal">
          {{ getScaleLabel(i) }}
        </div>
      </button>
    </div>

    <!-- Scale Description -->
    <div class="flex justify-between text-xs text-gray-500 mt-4">
      <span class="text-left">{{ getScaleLabel(1) }}</span>
      <span class="text-right">{{ getScaleLabel(question.options) }}</span>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue'
import { useQuestionnaireStore } from '../../stores/questionnaire'
import { LikertQuestion } from '../../types'

const props = defineProps<{
  question: LikertQuestion
  questionIndex: number
  subsectionIndex: number
}>()

const emit = defineEmits<{
  answer: []
}>()

const store = useQuestionnaireStore()
const selectedOption = ref<number | null>(null)
const isReversed = ref(false)

// Determine if this question should show the reverse version (only once during mount)
onMounted(() => {
  isReversed.value = store.isQuestionReversed(props.questionIndex, props.subsectionIndex)
  
  // Load existing answer if any
  const stored = store.getAnswer(props.questionIndex, props.subsectionIndex)
  if (stored !== undefined && typeof stored === 'number') {
    selectedOption.value = stored
  } else {
    selectedOption.value = null
  }
})

function selectOption(value: number) {
  selectedOption.value = value
  handleChange()
}

function handleChange() {
  store.setAnswer(props.questionIndex, props.subsectionIndex, selectedOption.value)
  emit('answer')
}

function getScaleColor(i: number): string {
  if (props.question.options === 5) {
    if (i === 1) return 'hover:bg-red-50'
    if (i === 2) return 'hover:bg-orange-50'
    if (i === 3) return 'hover:bg-yellow-50'
    if (i === 4) return 'hover:bg-lime-50'
    if (i === 5) return 'hover:bg-green-50'
  }
  return ''
}

function getScaleLabel(i: number): string {
  if (props.question.options === 5) {
    const labels = ['完全不同意', '不同意', '既不同意也不反对', '同意', '完全同意']
    return labels[i - 1] || ''
  }
  if (props.question.options === 4) {
    const labels = ['没有或很少', '有时', '经常', '总是']
    return labels[i - 1] || ''
  }
  return i.toString()
}

// Watch for external changes (when navigating between questions)
watch(() => store.state.currentQuestionIndex, () => {
  const stored = store.getAnswer(props.questionIndex, props.subsectionIndex)
  if (stored !== undefined && typeof stored === 'number') {
    selectedOption.value = stored
  } else {
    selectedOption.value = null
  }
})
</script>
