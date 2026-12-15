<template>
  <div class="public-background"></div>
  <main class="layout-main">
    <router-view />
  </main>
</template>

<script setup lang="ts"></script>

<style scoped>
.layout-badge {
  position: fixed;
  top: 0;
  left: 0;
}

.public-background {
  position: fixed;
  z-index: -1;
  top: 0;
  left: 0;
  width: 100dvw;
  height: 100dvh;
  background-image: url("@/assets/trama_negativo.svg");
  background-size: cover;
  opacity: 0.1;
}
</style>
