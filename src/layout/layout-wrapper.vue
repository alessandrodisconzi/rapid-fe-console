<script setup lang="ts">
// import { useRoute } from "vue-router";
// import { computed, defineAsyncComponent } from "vue";

const layouts = {
  default: () => import("./default.vue"),
  public: () => import("./public.vue"),
};

const route = useRoute();

const layoutComponent = computed(() => {
  const name = (route.meta.layout || "default") as keyof typeof layouts;
  const loader = layouts[name] || layouts.default;
  return defineAsyncComponent(loader);
});
</script>

<template>
  <component :is="layoutComponent">
    <router-view />
  </component>
</template>
