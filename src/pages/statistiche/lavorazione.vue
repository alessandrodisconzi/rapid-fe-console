<script setup lang="ts"></script>
<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Per utente</div>
        </div>
      </template>
      <template #content>
        <StatOreLavorazioneUtente />
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
