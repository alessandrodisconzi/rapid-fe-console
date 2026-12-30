<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { ArticoloNonConformitaMinimalDto } from "@/services/api-schema";
import { useOperatoriOptions } from "./non-conformita";

// Fornito da <DynamicDialog />; le N.C. arrivano da dialog.open(..., { data: { nonConformita } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const nonConformita: ArticoloNonConformitaMinimalDto[] =
  dialogRef?.value.data?.nonConformita ?? [];

// Con una sola N.C. si propongono gli operatori assegnati; con più N.C. si sceglie
// a mano, perché ognuna può averne di diversi
const idSingola =
  nonConformita.length === 1 ? nonConformita[0]?.id : undefined;
const { data: nc, isFetching } = useNc(() => idSingola);
const assegnati = computed(() =>
  (nc.value?.operatori ?? []).map((o) => o.operatore),
);

const { options, isPending: isLoadingUsers } = useOperatoriOptions(
  () => assegnati.value,
);

const operatori = ref<number[]>([]);
let proposti = false;
watchEffect(() => {
  if (proposti || isFetching.value || !nc.value) return;
  proposti = true;
  operatori.value = assegnati.value
    .map((o) => o?.id)
    .filter((id) => id != null);
});

const { mutate: segnala, isPending: isSending } = useSegnalaNc();

const onSend = () => {
  if (!operatori.value.length) return;
  segnala(
    { nonConformita, operatori: operatori.value },
    {
      onSuccess: ({ riusciti, falliti }) => {
        if (falliti > 0)
          sendMessageWarning(
            `${riusciti} segnalazioni inviate, ${falliti} non inviate`,
          );
        else
          sendMessageSuccess(
            riusciti === 1
              ? "Segnalazione inviata"
              : `${riusciti} segnalazioni inviate`,
          );
        dialogRef?.value.close({ saved: true });
      },
    },
  );
};
</script>
<template>
  <form class="flex flex-col gap-4" @submit.prevent="onSend">
    <p
      v-if="nonConformita.length > 1"
      class="max-h-24 overflow-auto text-sm text-muted-color"
    >
      {{ nonConformita.map((n) => n.codiceInternoNC).join(", ") }}
    </p>

    <div class="flex flex-col gap-2">
      <Label for="operatoriSegnala" class="font-semibold">Operatori</Label>
      <MultiSelect
        inputId="operatoriSegnala"
        v-model="operatori"
        :options="options"
        optionLabel="label"
        optionValue="value"
        placeholder="Seleziona gli operatori"
        display="chip"
        :loading="isLoadingUsers || isFetching"
        :disabled="isSending || isFetching"
        filter
        showClear
        fluid
      />
      <small class="text-muted-color">
        <template v-if="nonConformita.length > 1">
          Ogni operatore riceve una notifica per ciascuna N.C.
        </template>
        <template v-else>
          Proposti quelli assegnati alla N.C. La scelta non cambia gli operatori
          assegnati.
        </template>
      </small>
    </div>

    <div class="flex justify-end gap-2">
      <Button
        type="button"
        severity="secondary"
        :disabled="isSending"
        @click="dialogRef?.close()"
        >Annulla</Button
      >
      <Button
        type="submit"
        label="Invia segnalazione"
        :disabled="!operatori.length"
        :loading="isSending"
      />
    </div>
  </form>
</template>
