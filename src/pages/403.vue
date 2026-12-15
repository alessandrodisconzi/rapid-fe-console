<script setup>
import ArrowLeft from "@primeicons/vue/arrow-left";
// import { useRouter } from "vue-router";

// const router = useRouter();
</script>
<template>
  <div class="page-error">
    <h1 class="code">403</h1>
    <h2>Vietato!</h2>
    <RouterLink to="/diario"><ArrowLeft :size="14" /> Indietro</RouterLink>
  </div>
</template>
<style scoped>
.page-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
  margin-top: 4rem;
}
.code {
  font-size: 6rem;
  margin: 0;
}
</style>
<route lang="yaml">
meta:
  layout: public
</route>
