<script setup lang="ts">
import { Plus } from "@primeicons/vue";
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Permessi</div>
          <Button>
            <Plus />
            Nuovo permesso
          </Button>
        </div>
      </template>
      <template #content>
        <PermessiDataTable />
      </template>
    </Card>
  </div>
</template>
