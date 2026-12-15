<script setup lang="ts">
import { Bell, Check } from "@primeicons/vue";
import type Popover from "primevue/popover";
import {
  PathsApiV1NotificationsGetParametersQueryDirection as Direction,
  type NotificationDto,
} from "@/services/api-schema";
import { isNotificaUnread, PaginaNotificaPath } from "@/utility/notifiche";

const router = useRouter();
const popover = useTemplateRef<InstanceType<typeof Popover>>("popover");

const { data: unreadCount } = useUnreadNotificationsCount();
const { data: notifiche, isPending } = useNotifications({
  size: 10,
  sortBy: "dataCreazione",
  direction: Direction.DESC,
});
const { mutate: markAsRead } = useMarkNotificationAsRead();
const { mutate: markAllAsRead, isPending: markingAll } =
  useMarkAllNotificationsAsRead();

const badge = computed(() => {
  const n = unreadCount.value ?? 0;
  return n > 99 ? "99+" : String(n);
});

const open = (n: NotificationDto) => {
  if (n.id != null && isNotificaUnread(n)) markAsRead(n.id);
  if (n.paginaName) {
    popover.value?.hide();
    router.push(PaginaNotificaPath[n.paginaName]);
  }
};

// PrimeVue posiziona la freccia a `bordo sinistro del target + arrow.offset`
// (1.125rem fisso): la centriamo sulla larghezza reale del bottone.
const arrowOffset = ref("1.125rem");
const toggle = (event: MouseEvent) => {
  const target = event.currentTarget as HTMLElement;

  console.log("target: ", target);
  console.log("offsetWidth: " + target.offsetWidth);

  arrowOffset.value = `${target.offsetWidth - 6}px`;
  popover.value?.toggle(event);
};

const vediTutte = () => {
  popover.value?.hide();
  router.push("/notifiche");
};
</script>

<template>
  <OverlayBadge
    v-if="unreadCount"
    :value="badge"
    severity="danger"
    size="small"
  >
    <Button
      severity="secondary"
      variant="text"
      :aria-label="`Notifiche (${unreadCount} non lette)`"
      @click="toggle"
    >
      <Bell />
    </Button>
  </OverlayBadge>
  <Button
    v-else
    severity="secondary"
    variant="text"
    aria-label="Notifiche"
    @click="toggle"
  >
    <Bell />
  </Button>

  <Popover
    ref="popover"
    :style="{ '--p-popover-arrow-offset': arrowOffset }"
    :pt="{ content: { class: 'p-0!' } }"
  >
    <div class="flex w-96 flex-col">
      <header class="flex items-center justify-between px-4 py-3">
        <span class="font-semibold">Notifiche</span>
        <Button
          v-if="unreadCount"
          label="Segna tutte come lette"
          size="small"
          variant="text"
          :loading="markingAll"
          @click="markAllAsRead()"
        >
          <template #icon><Check /></template>
        </Button>
      </header>
      <Divider class="m-0!" />

      <div class="max-h-96 overflow-y-auto">
        <div v-if="isPending" class="flex flex-col gap-3 p-4">
          <div v-for="i in 3" :key="i" class="flex gap-3">
            <Skeleton shape="circle" size="2rem" />
            <div class="flex flex-1 flex-col gap-2">
              <Skeleton width="60%" />
              <Skeleton />
            </div>
          </div>
        </div>

        <div
          v-else-if="!notifiche?.content?.length"
          class="text-muted-color flex flex-col items-center gap-2 p-8 text-sm"
        >
          <Bell class="size-6" />
          Nessuna notifica
        </div>

        <ul v-else>
          <li v-for="n in notifiche.content" :key="n.id">
            <NotificaItem :notifica="n" compact @click="open" />
          </li>
        </ul>
      </div>

      <Divider class="m-0!" />
      <Button
        label="Vedi tutte"
        variant="text"
        size="small"
        class="m-1"
        @click="vediTutte"
      />
    </div>
  </Popover>
</template>
