<script setup lang="ts">
import { ArrowLeft } from "@primeicons/vue";
import DocumentiViewer from "@/components/documenti/DocumentiViewer.vue";
import { DocumentEntity } from "@/services/api-schema";

// Il punto nel nome del file evita che la pagina venga annidata in clienti.vue
const route = useRoute("/settings/clienti.[id].documenti");

const clienteId = computed(() => {
  const id = Number(route.params.id);
  return Number.isInteger(id) ? id : undefined;
});

const { data: cliente } = useCliente(clienteId);
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex items-center gap-2">
          <RouterLink to="/settings/clienti" custom v-slot="{ navigate }">
            <Button
              iconOnly
              severity="secondary"
              rounded
              size="small"
              variant="text"
              aria-label="Torna ai clienti"
              @click="navigate"
            >
              <ArrowLeft />
            </Button>
          </RouterLink>
          <div>Documenti {{ cliente?.denominazione }}</div>
        </div>
      </template>
      <template #content>
        <DocumentiViewer :entity="DocumentEntity.CLIENTE" :entityId="clienteId" />
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
