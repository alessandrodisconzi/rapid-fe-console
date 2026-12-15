<script setup lang="ts">
import { Plus } from "@primeicons/vue";
</script>
<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Ordini</div>
          <Button @click="">
            <Plus />
            Nuovo ordine
          </Button>
        </div>
      </template>
      <template #content>
        <OrdiniDataTable />
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
