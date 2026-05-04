<template>
  <div class="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
    <div class="max-w-4xl mx-auto">
      <div class="bg-white rounded-lg shadow-md p-8">
        <h1 class="text-4xl font-bold mb-8 text-center text-gray-900">
          问卷填写完成！
        </h1>

        <!-- Display Scale Results -->
        <div v-if="scaleResults.length > 0" class="mb-8">
          <h2 class="text-2xl font-bold mb-6 text-gray-800">您的量表结果</h2>
          <div class="grid gap-6">
            <div
              v-for="result in scaleResults"
              :key="result.subsectionIndex"
              class="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-6"
            >
              <h3 class="text-lg font-semibold text-gray-800 mb-2">
                {{ getSubsectionTitle(result.subsectionIndex) }}
              </h3>
              <p class="text-gray-700 mb-2">
                总分: <span class="font-bold text-2xl text-blue-600">{{ result.score }}</span>
              </p>
              <p class="text-lg text-gray-800">
                结果: <span class="font-bold text-xl text-green-600">{{ result.result }}</span>
              </p>
            </div>
          </div>
        </div>

        <!-- Summary Statistics -->
        <div class="mb-8 bg-gray-50 rounded-lg p-6">
          <h2 class="text-xl font-bold mb-4 text-gray-800">填写统计</h2>
          <ul class="text-gray-700 space-y-2">
            <li>
              <strong>总部分数:</strong> {{ response?.subsectionResults.length }}
            </li>
            <li>
              <strong>总问题数:</strong> {{ response?.allAnswers.length }}
            </li>
            <li>
              <strong>完成时间:</strong> {{ formatTimestamp(response?.timestamp) }}
            </li>
          </ul>
        </div>

        <!-- Full Response Data -->
        <div class="mb-8">
          <h2 class="text-xl font-bold mb-4 text-gray-800">完整数据（已发送至 console）</h2>
          <div class="bg-gray-900 text-gray-100 p-4 rounded-lg overflow-auto max-h-96">
            <pre class="text-xs">{{ JSON.stringify(response, null, 2) }}</pre>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-4 justify-center">
          <button
            @click="downloadResults"
            class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            下载结果
          </button>
          <button
            @click="resetAndRestart"
            class="bg-green-600 hover:bg-green-700 text-white font-bold py-2 px-6 rounded-lg transition"
          >
            重新填写
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useQuestionnaireStore } from '../stores/questionnaire'
import { ScaleResult } from '../types'

const store = useQuestionnaireStore()

const response = computed(() => store.buildResponse())

const scaleResults = computed(() => {
  if (!response.value) return []
  
  return response.value.subsectionResults
    .filter(sr => sr.type === 'scale' && sr.totalScore !== undefined && sr.scaleResult)
    .map(sr => ({
      subsectionIndex: sr.subsectionIndex,
      score: sr.totalScore!,
      result: sr.scaleResult!,
    } as ScaleResult))
})

function getSubsectionTitle(subsectionIndex: number): string {
  if (!store.questionnaireData) return ''
  return store.questionnaireData.subsections[subsectionIndex]?.intro.split('\n')[0] || `部分 ${subsectionIndex + 1}`
}

function formatTimestamp(timestamp?: string): string {
  if (!timestamp) return ''
  return new Date(timestamp).toLocaleString('zh-CN')
}

function downloadResults() {
  if (!response.value) return
  
  const dataStr = JSON.stringify(response.value, null, 2)
  const dataBlob = new Blob([dataStr], { type: 'application/json' })
  const url = URL.createObjectURL(dataBlob)
  const link = document.createElement('a')
  link.href = url
  link.download = `questionnaire-response-${new Date().getTime()}.json`
  link.click()
  URL.revokeObjectURL(url)
}

function resetAndRestart() {
  store.resetQuestionnaire()
  window.location.reload()
}
</script>
