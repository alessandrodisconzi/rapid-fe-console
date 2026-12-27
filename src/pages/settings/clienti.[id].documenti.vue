<script setup lang="ts">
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
          <BackButton fallback="/settings/clienti" label="Torna ai clienti" />
          <div>Documenti {{ cliente?.denominazione }}</div>
        </div>
      </template>
      <template #content>
        <DocumentiViewer
          :entity="DocumentEntity.CLIENTE"
          :entityId="clienteId"
        />
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
