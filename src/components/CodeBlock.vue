<template>
  <div class="overflow-hidden rounded-md border border-default">
    <div class="flex items-center justify-between border-b border-default bg-elevated px-4 py-2">
      <span class="flex items-center gap-2 text-sm font-medium text-muted">
        <UIcon
          :name="language === 'java' ? 'i-lucide-coffee' : 'i-lucide-settings'"
          class="size-4"
        />
        {{ filename }}
      </span>
      <UButton
        :icon="copied ? 'i-lucide-check' : 'i-lucide-copy'"
        :label="copied ? 'Copied' : 'Copy'"
        color="neutral"
        variant="ghost"
        size="xs"
        @click="copy(code)"
      />
    </div>
    <!-- Prism escapes the source before wrapping tokens, so the HTML is safe to inject.
         No `language-*` class: Prism's auto-highlighter would copy it onto the <pre> and the
         theme would add margins; only the theme's `.token` colours are used. -->
    <!-- eslint-disable-next-line vue/no-v-html -->
    <pre
      class="overflow-x-auto bg-[#2d2d2d] p-5 font-mono text-sm/relaxed text-[#ccc] scheme-dark"
    ><code v-html="html" /></pre>
  </div>
</template>

<script setup lang="ts">
// Prism must load before its language components, which register themselves on the global.
import Prism from 'prismjs'
// eslint-disable-next-line sort-imports
import 'prismjs/components/prism-java'
import 'prismjs/components/prism-properties'
import 'prismjs/themes/prism-tomorrow.css'
import { computed } from 'vue'
import { useClipboard } from '@vueuse/core'

const { code, language, filename } = defineProps<{
  code: string
  language: 'java' | 'properties'
  filename: string
}>()

const { copy, copied } = useClipboard()

const html = computed(() => Prism.highlight(code, Prism.languages[language]!, language))
</script>
