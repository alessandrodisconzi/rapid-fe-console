<script setup lang="ts">
import { Plus } from "@primeicons/vue";
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex justify-between">
          <div>Certificati</div>
          <RouterLink to="/settings/certificati/crea" custom v-slot="{ navigate }">
            <Button @click="navigate">
              <Plus />
              Nuovo certificato
            </Button>
          </RouterLink>
        </div>
      </template>
      <template #content>
        <CertificatiDataTable />
      </template>
    </Card>
  </div>
</template>
