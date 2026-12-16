<script setup lang="ts">
import { Plus } from "@primeicons/vue";
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Registro articoli</div>
          <Button>
            <Plus />
            Nuovo codice articolo
          </Button>
        </div>
      </template>
      <template #content>
        <CodiciArticoloDataTable />
      </template>
    </Card>
  </div>
</template>
