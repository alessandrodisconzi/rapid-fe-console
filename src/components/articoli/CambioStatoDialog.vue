<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { ArticoloMinimalDto } from "@/services/api-schema";

// Fornito da <DynamicDialog />; gli articoli arrivano da dialog.open(..., { data: { articoli } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const articoli: ArticoloMinimalDto[] = dialogRef?.value.data?.articoli ?? [];

const stati = Object.values(StatoArticoloUI);
const stato = ref<StatoArticolo>();
const generaConformita = ref(false);

// EVADIBILE richiede la checklist completa: gli articoli senza vengono esclusi
const esclusi = computed(() =>
  stato.value === StatoArticolo.EVADIBILE
    ? articoli.filter((a) => !a.checklist?.completa)
    : [],
);
const daAggiornare = computed(() =>
  articoli.filter((a) => a.id != null && !esclusi.value.includes(a)),
);

const { mutate: changeStato, isPending: isSaving } = useChangeStatoArticoli();

const onSave = () => {
  if (!stato.value || daAggiornare.value.length === 0) return;

  changeStato(
    {
      articoli: daAggiornare.value.map((a) => a.id as number),
      stato: stato.value,
      generaConformita:
        stato.value === StatoArticolo.COLLAUDO_OK && generaConformita.value,
    },
    {
      onSuccess: () => {
        const n = daAggiornare.value.length;
        sendMessageSuccess(
          n === 1 ? "Stato aggiornato" : `Stato aggiornato per ${n} articoli`,
        );
        dialogRef?.value.close({ saved: true });
      },
    },
  );
};
</script>
<template>
  <div class="flex flex-col gap-4">
    <c-select
      id="stato"
      label="Nuovo stato"
      required
      dense
      v-model="stato"
      :options="stati"
      optionLabel="title"
      optionValue="value"
      placeholder="Seleziona lo stato"
      :disabled="isSaving"
      checkmark
    >
      <template #option="{ option }">
        <Tag :value="option.title" :class="option.twClass" />
      </template>
    </c-select>

    <div
      v-if="stato === StatoArticolo.COLLAUDO_OK"
      class="flex items-center gap-2"
    >
      <Checkbox
        v-model="generaConformita"
        inputId="generaConformita"
        binary
        :disabled="isSaving"
      />
      <label for="generaConformita">Genera i documenti di conformità</label>
    </div>

    <Message v-if="esclusi.length" severity="warn" size="small">
      <template v-if="daAggiornare.length === 0">
        Checklist non completa: lo stato Evadibile non si può impostare.
      </template>
      <template v-else>
        Checklist non completa, esclusi dal cambio stato:
        {{ esclusi.map((a) => a.matricola).join(", ") }}
      </template>
    </Message>

    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="dialogRef?.close()">Annulla</Button>
      <Button
        label="Salva"
        :disabled="!stato || daAggiornare.length === 0"
        :loading="isSaving"
        @click="onSave"
      />
    </div>
  </div>
</template>
