<template>
  <ul class="flex flex-col gap-1">
    <li
      v-for="tag in tags"
      :key="tag.key"
      class="truncate rounded border border-default px-1.5 py-0.5 hover:border-accented hover:whitespace-normal hover:break-all"
    >
      {{ tag.key }}: {{ tag.value }}
    </li>
  </ul>
</template>

<script setup lang="ts">
import type Tag from '@/model/Tag'

defineProps<{ tags: Tag[] }>()
</script>
