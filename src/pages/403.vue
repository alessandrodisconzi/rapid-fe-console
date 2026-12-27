<script setup>
// Si arriva qui da un redirect del router: indietro torna alla pagina di prima
</script>
<template>
  <div class="page-error">
    <h1 class="code">403</h1>
    <h2>Vietato!</h2>
    <BackButton fallback="/" label="Indietro" showLabel />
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
