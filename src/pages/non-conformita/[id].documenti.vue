<script setup lang="ts">
import DocumentiViewer from "@/components/documenti/DocumentiViewer.vue";
import { TIPO_DOCUMENTO_NC } from "@/components/non-conformita/non-conformita";
import { DocumentEntity } from "@/services/api-schema";

const route = useRoute("/non-conformita/[id].documenti");

const ncId = computed(() => {
  const id = Number(route.params.id);
  return Number.isInteger(id) ? id : undefined;
});

// Gli allegati non sono legati alla N.C. ma al suo articolo, con tipo DOC_NC
const { data: nc, isError } = useNc(ncId);
</script>

<template>
  <div class="p-4">
    <Card>
      <template #title>
        <div class="flex items-center gap-2">
          <BackButton
            fallback="/non-conformita"
            label="Torna alle non conformità"
          />
          <div>
            Documenti N.C.
            <span v-if="nc" class="text-muted-color">
              {{ nc.codiceInternoNC }}
              <template v-if="nc.articolo?.matricola">
                · {{ nc.articolo.matricola }}
              </template>
              <template v-if="nc.articolo?.cliente">
                · {{ nc.articolo.cliente }}
              </template>
            </span>
          </div>
        </div>
      </template>
      <template #content>
        <Message v-if="ncId === undefined || isError" severity="error">
          Non conformità non trovata
        </Message>
        <DocumentiViewer
          v-else
          :entity="DocumentEntity.ARTICOLO"
          :entityId="nc?.articolo?.id"
          :tipi="[TIPO_DOCUMENTO_NC]"
        />
      </template>
    </Card>
  </div>
</template>
