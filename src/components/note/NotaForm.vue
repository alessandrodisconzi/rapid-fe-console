<script setup lang="ts">
import type { FormSubmitEvent } from "@primevue/forms/form";
import { zodResolver } from "@primevue/forms/resolvers/zod";
import { z } from "zod";
import type { NotaDto } from "@/services/api-schema";
import type { SchemaShape } from "@/types";

export type NotaFormValues = Required<Pick<NotaDto, "text" | "shared">>;

const props = defineProps<{
  /** Nota da modificare; se assente il form è in creazione */
  nota?: NotaDto;
  /** Salvataggio in corso, gestito da chi usa il form */
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: "submit", values: NotaFormValues): void;
  (e: "dismiss"): void;
}>();

const schema = z.object({
  text: z.string().trim().min(1, "Il testo è obbligatorio"),
  shared: z.boolean(),
} satisfies SchemaShape<NotaFormValues>);

const resolver = zodResolver(schema);

const initialValues = {
  text: props.nota?.text ?? "",
  shared: props.nota?.shared ?? false,
};

const onFormSubmit = ({ valid, values }: FormSubmitEvent) => {
  if (!valid) return;
  emit("submit", schema.parse(values));
};
</script>
<template>
  <Form
    v-slot="$form"
    :resolver="resolver"
    :initialValues="initialValues"
    @submit="onFormSubmit"
    class="flex flex-col w-full gap-4"
  >
    <div class="flex flex-col gap-2">
      <Label for="nota-text" class="font-semibold">
        Testo<span class="text-red-500">*</span>
      </Label>
      <!-- Le note possono essere lunghe: cresce col testo fino a metà schermo, poi scorre -->
      <Textarea
        id="nota-text"
        name="text"
        rows="8"
        autoResize
        autofocus
        fluid
        class="max-h-[50vh] overflow-y-auto!"
        :invalid="!!$form.text?.error"
        aria-describedby="nota-text-error"
      />
      <Message
        v-if="$form.text?.error"
        id="nota-text-error"
        severity="error"
        size="small"
        variant="simple"
      >
        {{ $form.text.error.message }}
      </Message>
    </div>
    <div class="flex items-center gap-2">
      <ToggleSwitch inputId="nota-shared" name="shared" />
      <Label for="nota-shared" class="font-semibold">Condivisa</Label>
    </div>
    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="emit('dismiss')">Annulla</Button>
      <Button
        type="submit"
        :label="nota ? 'Salva' : 'Aggiungi nota'"
        :loading="loading"
      />
    </div>
  </Form>
</template>
<style scoped></style>
