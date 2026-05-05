<template>
  <div class="flex flex-col min-h-screen bg-gray-50">
    <div class="flex-1">
      <QuestionnaireView v-if="store.questionnaireData && !store.state.completed" />
      <ResultsView v-else-if="store.state.completed" />
      <div v-else class="flex items-center justify-center min-h-screen">
        <div class="text-center">
          <h1 class="text-3xl font-bold mb-4">问卷系统</h1>
          <p class="text-gray-600 mb-6">正在加载问卷...</p>
        </div>
      </div>
    </div>
    <!-- ICP备案Footer -->
    <footer class="bg-white border-t border-gray-200 py-6 text-center text-gray-600 text-sm">
      <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener noreferrer" class="hover:text-blue-600 transition-colors">陕ICP备2026000917号-1</a>
    </footer>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue'
import { useQuestionnaireStore } from './stores/questionnaire'
import QuestionnaireView from './views/QuestionnaireView.vue'
import ResultsView from './views/ResultsView.vue'

const store = useQuestionnaireStore()

onMounted(async () => {
  // Get questionnaire name from URL query
  const params = new URLSearchParams(window.location.search)
  const questionnaireName = params.get('questionnaire') || 'general'

  try {
    // Dynamically import the questionnaire JSON
    const data = await import(`./questionnaires/${questionnaireName}.json`)
    store.initializeQuestionnaire(data.default)
  } catch (error) {
    console.error(`Failed to load questionnaire: ${questionnaireName}`, error)
    alert(`无法加载问卷: ${questionnaireName}`)
  }
})
</script>
