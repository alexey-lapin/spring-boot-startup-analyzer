<template>
  <UButton
    label="Analyze File"
    icon="i-lucide-upload"
    :loading="isLoading"
    class="mt-auto self-start"
    @click="open()"
  />
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAnalysisStore } from '@/store/AnalysisStore'
import { useFileDialog } from '@vueuse/core'

const analysisStore = useAnalysisStore()
const { isLoading } = storeToRefs(analysisStore)

// `reset` clears the selection, so picking the same file again (e.g. after fixing it) re-analyzes.
const { open, onChange } = useFileDialog({
  accept: 'application/json,.json',
  multiple: false,
  reset: true,
})

onChange((files) => {
  const file = files?.[0]
  if (file) analysisStore.analyzeFromFile(file)
})
</script>
