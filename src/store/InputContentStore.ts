import { defineStore } from 'pinia'
import { ref } from 'vue'

/** The paste box content; kept while a result is shown so Clear brings it back. */
export const useInputContentStore = defineStore('sbsa-input-content', () => {
  const inputContent = ref('')
  return { inputContent }
})
