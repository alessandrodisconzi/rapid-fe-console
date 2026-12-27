<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import { TipoNota } from "@/services/api-schema";
import NoteDataTable from "@/components/note/NoteDataTable.vue";

/**
 * Note di un articolo: quelle della matricola e quelle del suo codice articolo.
 * La riga della tabella ha il codice articolo solo come testo: l'id si prende
 * dall'articolo completo.
 */
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const articoloId: number | undefined = dialogRef?.value.data?.articoloId;

const { data: articolo, isPending } = useArticolo(() => articoloId);
const codiceArticoloId = computed(() => articolo.value?.codiceArticolo?.id);
</script>

<template>
  <Tabs value="matricola" lazy>
    <TabList>
      <Tab value="matricola">Matricola</Tab>
      <Tab value="codice" :disabled="codiceArticoloId == null">
        Codice articolo
        <span v-if="articolo?.codiceArticolo?.codice" class="text-muted-color">
          {{ articolo.codiceArticolo.codice }}
        </span>
      </Tab>
    </TabList>
    <TabPanels>
      <TabPanel value="matricola">
        <NoteDataTable
          v-if="articoloId != null"
          :tipo="TipoNota.ARTICOLO"
          :entityId="articoloId"
        />
      </TabPanel>
      <TabPanel value="codice">
        <NoteDataTable
          v-if="codiceArticoloId != null"
          :tipo="TipoNota.COD_ARTICOLO"
          :entityId="codiceArticoloId"
        />
        <Skeleton v-else-if="isPending" height="10rem" />
      </TabPanel>
    </TabPanels>
  </Tabs>
</template>
