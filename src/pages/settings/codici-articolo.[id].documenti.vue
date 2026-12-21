<script setup lang="ts">
import { ArrowLeft } from "@primeicons/vue";
import DocumentiViewer from "@/components/documenti/DocumentiViewer.vue";
import { DocumentEntity } from "@/services/api-schema";

// Il punto nel nome del file evita che la pagina venga annidata in codici-articolo.vue
const route = useRoute("/settings/codici-articolo.[id].documenti");

const codiceArticoloId = computed(() => {
  const id = Number(route.params.id);
  return Number.isInteger(id) ? id : undefined;
});

const { data: codiceArticolo } = useCodiceArticolo(codiceArticoloId);
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex items-center gap-2">
          <RouterLink to="/settings/codici-articolo" custom v-slot="{ navigate }">
            <Button
              iconOnly
              severity="secondary"
              rounded
              size="small"
              variant="text"
              aria-label="Torna ai codici articolo"
              @click="navigate"
            >
              <ArrowLeft />
            </Button>
          </RouterLink>
          <div>Documenti {{ codiceArticolo?.codice }}</div>
        </div>
      </template>
      <template #content>
        <DocumentiViewer
          :entity="DocumentEntity.COD_ARTICOLO"
          :entityId="codiceArticoloId"
        />
      </template>
    </Card>
  </div>
</template>
<style scoped></style>
