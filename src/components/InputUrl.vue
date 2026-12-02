<template>
  <form
    class="flex flex-col gap-4"
    @submit.prevent="analysisStore.analyzeFromUrl({ url, method })"
  >
    <UFieldGroup class="w-full">
      <USelect
        v-model="method"
        :items="methods"
        aria-label="HTTP method"
        class="w-28"
        :ui="{ content: 'min-w-80' }"
      />
      <UInput
        v-model="url"
        inputmode="url"
        placeholder="actuator endpoint url"
        aria-label="Actuator endpoint URL"
        class="flex-1"
      />
    </UFieldGroup>
    <UButton
      type="submit"
      :loading="isLoading"
      label="Analyze URL"
      icon="i-lucide-link"
      class="self-start"
    />
  </form>
</template>

<script setup lang="ts">
import type { SelectItem } from '@nuxt/ui'
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useAnalysisStore } from '@/store/AnalysisStore'

const analysisStore = useAnalysisStore()
const { isLoading } = storeToRefs(analysisStore)

const url = ref('http://localhost:8080/actuator/startup')
const method = ref<'GET' | 'POST'>('GET')

const methods = [
  { label: 'GET', value: 'GET', description: 'Retrieves a snapshot of the startup steps' },
  { label: 'POST', value: 'POST', description: 'Drains the startup steps buffer' },
] satisfies SelectItem[]
</script>
