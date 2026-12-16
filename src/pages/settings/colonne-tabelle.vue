<script setup lang="ts">
import { Plus } from "@primeicons/vue";
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Colonne tabelle</div>
          <Button>
            <Plus />
            Nuova configurazione
          </Button>
        </div>
      </template>
      <template #content>
        <ColonneTabelleDataTable />
      </template>
    </Card>
  </div>
</template>
