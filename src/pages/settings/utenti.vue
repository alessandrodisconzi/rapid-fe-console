<script setup lang="ts">
import { Plus } from "@primeicons/vue";
</script>

<script setup lang="ts"></script>
<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Utenti</div>
          <Button @click="">
            <Plus />
            Nuovo utente
          </Button>
        </div>
      </template>
      <template #content>
        <UtentiDataTable />
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
