<template>
  <div class="space-y-4">
    <!-- Options -->
    <div class="space-y-3">
      <label
        v-for="(option, index) in displayOptions"
        :key="index"
        class="flex items-start p-4 border-2 border-gray-200 rounded-lg cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition"
        :class="{ 'border-blue-500 bg-blue-50': selectedOptions.includes(index) }"
      >
        <input
          type="checkbox"
          :value="index"
          v-model.number="selectedOptions"
          @change="handleChange"
          class="w-4 h-4 text-blue-600 mt-1"
        />
        <span class="ml-3 text-gray-900 font-medium">{{ option }}</span>
      </label>
    </div>

    <!-- Custom input field -->
    <div v-if="question.include_arb_input && selectedOptions.includes(customOptionDisplayIndex)" class="mt-4">
      <input
        v-model="customInput"
        type="text"
        :placeholder="question.arb_input_hint || '请输入其他选项'"
        @input="handleChange"
        class="w-full px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue'
import { useQuestionnaireStore } from '../../stores/questionnaire'
import { MultiChoiceQuestion } from '../../types'

const props = defineProps<{
  question: MultiChoiceQuestion
  questionIndex: number
  subsectionIndex: number
}>()

const emit = defineEmits<{
  answer: []
}>()

const store = useQuestionnaireStore()
const selectedOptions = ref<number[]>([])
const customInput = ref('')

function createSeededRandom(seedText: string) {
  let seed = 0
  for (let index = 0; index < seedText.length; index++) {
    seed = Math.imul(31, seed) + seedText.charCodeAt(index) | 0
  }

  return () => {
    seed += 0x6D2B79F5
    let value = seed
    value = Math.imul(value ^ value >>> 15, value | 1)
    value ^= value + Math.imul(value ^ value >>> 7, value | 61)
    return ((value ^ value >>> 14) >>> 0) / 4294967296
  }
}

const optionOrder = computed(() => {
  const order = Array.from({ length: props.question.options.length }, (_, index) => index)
  if (!props.question.shuffle || props.question.options.length < 2 || !store.sessionId) {
    return order
  }

  const random = createSeededRandom(`${store.sessionId}-${props.subsectionIndex}-${props.questionIndex}`)
  for (let index = order.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1))
    ;[order[index], order[swapIndex]] = [order[swapIndex], order[index]]
  }

  return order
})

const displayOptions = computed(() => {
  const opts = optionOrder.value.map(index => props.question.options[index])
  if (props.question.include_arb_input) {
    opts.push(props.question.arb_input_hint || '其他')
  }
  return opts
})

const customOptionDisplayIndex = computed(() => displayOptions.value.length - 1)

function handleChange() {
  const answer: string[] = selectedOptions.value.map(displayIndex => {
    if (props.question.include_arb_input && displayIndex === customOptionDisplayIndex.value) {
      return customInput.value || ''
    }

    return displayOptions.value[displayIndex]
  })
  
  store.setAnswer(props.questionIndex, props.subsectionIndex, answer.length > 0 ? answer : null)
  emit('answer')
}

// Load existing answer on mount
onMounted(() => {
  const stored = store.getAnswer(props.questionIndex, props.subsectionIndex)
  if (stored && Array.isArray(stored)) {
    selectedOptions.value = stored
      .map(value => {
        if (typeof value === 'string') {
          const displayIndex = displayOptions.value.indexOf(value)
          if (displayIndex >= 0) {
            return displayIndex
          }

          return customOptionDisplayIndex.value
        }
        return -1
      })
      .filter(index => index >= 0)

    const customValue = stored.find(s => typeof s === 'string' && !displayOptions.value.includes(s))
    if (customValue) {
      customInput.value = customValue
    }
  } else {
    selectedOptions.value = []
    customInput.value = ''
  }
})

// Watch for external changes (when navigating between questions)
watch(() => store.state.currentQuestionIndex, () => {
  const stored = store.getAnswer(props.questionIndex, props.subsectionIndex)
  if (stored && Array.isArray(stored)) {
    selectedOptions.value = stored
      .map(value => {
        if (typeof value === 'string') {
          const displayIndex = displayOptions.value.indexOf(value)
          if (displayIndex >= 0) {
            return displayIndex
          }

          return customOptionDisplayIndex.value
        }
        return -1
      })
      .filter(index => index >= 0)

    const customValue = stored.find(s => typeof s === 'string' && !displayOptions.value.includes(s))
    if (customValue) {
      customInput.value = customValue
    }
  } else {
    selectedOptions.value = []
    customInput.value = ''
  }
})
</script>
