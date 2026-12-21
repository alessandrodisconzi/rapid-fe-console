<script setup lang="ts">
import { Plus } from "@primeicons/vue";
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Checklists</div>
          <Button @click="$router.push({ name: '/settings/checklists.crea' })">
            <Plus />
            Nuova checklist
          </Button>
        </div>
      </template>
      <template #content>
        <ChecklistsDataTable />
      </template>
    </Card>
  </div>
</template>
