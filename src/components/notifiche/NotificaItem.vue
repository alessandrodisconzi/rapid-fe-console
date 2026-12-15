<script setup lang="ts">
import { TipoNotificaUI, isNotificaUnread, userInitials } from "@/utility/notifiche";
import type { NotificationDto } from "@/services/api-schema";

const { notifica, compact = false } = defineProps<{
  notifica: NotificationDto;
  /** Versione ridotta per il popover: messaggio troncato a 2 righe. */
  compact?: boolean;
}>();

defineEmits<{ click: [notifica: NotificationDto] }>();

const unread = computed(() => isNotificaUnread(notifica));
const tipo = computed(() =>
  notifica.type ? TipoNotificaUI[notifica.type] : undefined,
);
</script>

<template>
  <button
    type="button"
    class="hover:bg-emphasis flex w-full gap-3 px-4 py-3 text-left transition-colors"
    :class="{ 'bg-highlight/30': unread }"
    @click="$emit('click', notifica)"
  >
    <Avatar
      :label="userInitials(notifica.userCreazione)"
      shape="circle"
      class="shrink-0 text-xs"
    />
    <div class="min-w-0 flex-1">
      <div class="flex items-start justify-between gap-2">
        <span
          class="truncate text-sm"
          :class="unread ? 'font-semibold' : 'font-medium'"
        >
          {{ notifica.title }}
        </span>
        <span
          v-if="notifica.dataCreazione"
          class="text-muted-color shrink-0 text-xs"
          :title="dayjs(notifica.dataCreazione).format('LLL')"
        >
          {{ dayjs(notifica.dataCreazione).fromNow() }}
        </span>
      </div>
      <p class="text-muted-color text-sm" :class="{ 'line-clamp-2': compact }">
        {{ notifica.message }}
      </p>
      <div class="mt-1 flex items-center gap-2">
        <Tag
          v-if="tipo"
          :value="tipo.label"
          :severity="tipo.severity"
          class="px-1.5! py-0! text-xs!"
        />
        <span
          v-if="!compact && notifica.userCreazione"
          class="text-muted-color text-xs"
        >
          da {{ notifica.userCreazione.name }}
          {{ notifica.userCreazione.lastName }}
        </span>
      </div>
    </div>
    <span
      v-if="unread"
      class="bg-primary mt-1.5 size-2 shrink-0 rounded-full"
      aria-label="Non letta"
    />
  </button>
</template>
