<script setup lang="ts">
import { ArrowLeft } from "@primeicons/vue";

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
        <!-- TODO: elenco e caricamento con useDocumentiByEntity(DocumentEntity.CLIENTE, clienteId) -->
        <Message severity="info">Pagina in sviluppo</Message>
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
