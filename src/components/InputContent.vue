<template>
  <form
    class="flex flex-col gap-4 lg:flex-1"
    @submit.prevent="analysisStore.analyzeFromText(inputContent)"
  >
    <UTextarea
      v-model="inputContent"
      :rows="8"
      placeholder="Paste /actuator/startup JSON payload"
      aria-label="Startup JSON payload"
      class="w-full lg:flex-1 lg:items-stretch"
      :ui="{ base: 'font-mono text-xs resize-none' }"
    />
    <UButton
      type="submit"
      :loading="isLoading"
      label="Analyze JSON"
      icon="i-lucide-code"
      class="self-start"
    />
  </form>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAnalysisStore } from '@/store/AnalysisStore'
import { useInputContentStore } from '@/store/InputContentStore'

const analysisStore = useAnalysisStore()
const { isLoading } = storeToRefs(analysisStore)
const { inputContent } = storeToRefs(useInputContentStore())
</script>
