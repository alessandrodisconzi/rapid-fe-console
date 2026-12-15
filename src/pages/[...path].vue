<script setup></script>
<template>
  <div class="page-error">
    <img src="@/assets/404.svg" alt="404" class="illustration" />
    <RouterLink to="/" custom v-slot="{ navigate }">
      <Button label="Home" @click="navigate" />
    </RouterLink>
  </div>
</template>
<style scoped>
.page-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1rem;
}
.illustration {
  width: 500px;
  max-width: 100%;
  max-height: 500px;
}
</style>
<route lang="yaml">
meta:
  layout: public
</route>
