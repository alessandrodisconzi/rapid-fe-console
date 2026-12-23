<script setup lang="ts">
const props = defineProps<{ id: number; nomeFile?: string }>();

// La miniatura viene richiesta solo quando la card entra nel viewport
const el = useTemplateRef<HTMLElement>("el");
const visibile = ref(false);
const { stop } = useIntersectionObserver(
  el,
  ([entry]) => {
    if (entry?.isIntersecting) {
      visibile.value = true;
      stop();
    }
  },
  { rootMargin: "200px" },
);

const {
  data: blob,
  isFetching,
  isError,
} = useDocumentoThumbnail(
  computed(() => (visibile.value ? props.id : undefined)),
);
// URL revocato automaticamente al cambio del blob o allo smontaggio
const src = useObjectUrl(computed(() => blob.value ?? undefined));

const icona = computed(() => iconaFile(props.nomeFile));
</script>
<template>
  <div
    ref="el"
    class="bg-surface-100 dark:bg-surface-800 flex h-full w-full items-center justify-center overflow-hidden"
  >
    <Skeleton
      v-if="!visibile || isFetching"
      width="100%"
      height="100%"
      borderRadius="0"
    />
    <img
      v-else-if="src && !isError"
      :src="src"
      :alt="nomeFile"
      class="h-full w-full object-cover object-top"
      draggable="false"
    />
    <component
      v-else
      :is="icona.icon"
      :class="icona.color"
      class="h-12! w-12!"
    />
  </div>
</template>
