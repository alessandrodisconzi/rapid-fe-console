<!-- components/TruncatedCell.vue -->
<script setup lang="ts">
withDefaults(defineProps<{ text?: string | null; lines?: number }>(), {
  lines: 2,
});
</script>

<template>
  <div
    v-if="text"
    v-tooltip.top="{
      value: text,
      pt: { text: 'max-w-lg whitespace-pre-wrap' },
    }"
    class="line-clamp-(--lines) wrap-anywhere"
    :style="{ '--lines': lines }"
  >
    {{ text }}
  </div>
</template>
