<script setup lang="ts">
// import { Plus } from "@primeicons/vue";
</script>
<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Articoli</div>
          <!-- <Button @click="">
            <Plus />
            Nuovo cartellino
          </Button> -->
        </div>
      </template>
      <template #content>
        <ArticoliDataTable />
      </template>
    </Card>
  </div>
</template>

<style scoped></style>
