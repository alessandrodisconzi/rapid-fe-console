<script setup lang="ts">
const { toastProps } = defineProps(["toastProps"]);
</script>
<template>
  <div>
    <p>{{ toastProps?.data?.title }}</p>
    <p>{{ toastProps?.data?.detail }}</p>
  </div>
</template>
