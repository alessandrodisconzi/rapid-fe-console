<script setup lang="ts">
import { Plus } from "@primeicons/vue";
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Clienti</div>
          <Button>
            <Plus />
            Nuovo cliente
          </Button>
        </div>
      </template>
      <template #content>
        <ClientiDataTable />
      </template>
    </Card>
  </div>
</template>
