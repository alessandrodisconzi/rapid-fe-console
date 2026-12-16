<script setup lang="ts">
import { Plus } from "@primeicons/vue";
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Certificati</div>
          <Button>
            <Plus />
            Nuovo certificato
          </Button>
        </div>
      </template>
      <template #content>
        <CertificatiDataTable />
      </template>
    </Card>
  </div>
</template>
