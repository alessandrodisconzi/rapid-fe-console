<script setup lang="ts">
import { Bell, Check } from "@primeicons/vue";
import type { Dayjs } from "dayjs";
import {
  NotificationStatus,
  NotificationType,
  PathsApiV1NotificationsGetParametersQueryDirection as Direction,
  type NotificationDto,
} from "@/services/api-schema";
import {
  isNotificaUnread,
  PaginaNotificaPath,
  TipoNotificaUI,
} from "@/utility/notifiche";

const router = useRouter();

// ── Filtri ──────────────────────────────────────────────────────────────
const status = ref<NotificationStatus | null>(null);
const type = ref<NotificationType | null>(null);

const optionsStatus = [
  { label: "Tutte", value: null },
  { label: "Non lette", value: NotificationStatus.NEW },
];
const optionsTipo = Object.entries(TipoNotificaUI).map(([value, t]) => ({
  value: value as NotificationType,
  label: t.label,
}));

const query = computed(() => ({
  size: 25,
  sortBy: "dataCreazione",
  direction: Direction.DESC,
  status: status.value ?? undefined,
  type: type.value ?? undefined,
}));

const {
  data: result,
  isPending,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
} = useNotificationsInfinite(query);

const { data: unreadCount } = useUnreadNotificationsCount();
const { mutate: markAsRead } = useMarkNotificationAsRead();
const { mutate: markAllAsRead, isPending: markingAll } =
  useMarkAllNotificationsAsRead();

const notifiche = computed(
  () => result.value?.pages.flatMap((p) => p.content ?? []) ?? [],
);
const totale = computed(() => result.value?.pages[0]?.page?.totalElements);

// ── Raggruppamento per giorno ───────────────────────────────────────────
const dayLabel = (d: Dayjs) => {
  if (d.isToday()) return "Oggi";
  if (d.isYesterday()) return "Ieri";
  return d.format(d.year() === dayjs().year() ? "dddd D MMMM" : "D MMMM YYYY");
};

const gruppi = computed(() => {
  const map = new Map<string, NotificationDto[]>();
  for (const n of notifiche.value) {
    const d = dayjs(n.dataCreazione);
    const key = n.dataCreazione ? dayLabel(d) : "Senza data";
    map.set(key, [...(map.get(key) ?? []), n]);
  }
  return [...map].map(([label, items]) => ({ label, items }));
});

// ── Scroll infinito ─────────────────────────────────────────────────────
const scroller = useTemplateRef<HTMLElement>("scroller");
watch(query, () => scroller.value?.scrollTo({ top: 0 }));

useInfiniteScroll(
  scroller,
  async () => {
    if (!isFetchingNextPage.value) await fetchNextPage();
  },
  { distance: 100, canLoadMore: () => !!hasNextPage.value },
);

// ── Azioni ──────────────────────────────────────────────────────────────
const open = (n: NotificationDto) => {
  if (n.id != null && isNotificaUnread(n)) markAsRead(n.id);
  if (n.paginaName) router.push(PaginaNotificaPath[n.paginaName]);
};
</script>

<template>
  <div class="p-4">
    <Card class="mx-auto max-w-5xl" :pt="{ body: { class: 'p-0!' } }">
      <template #title>
        <div class="flex items-center justify-between gap-4 px-5 pt-5">
          <div class="flex items-center gap-2">
            Notifiche
            <Badge
              v-if="unreadCount"
              :value="`${unreadCount} non lette`"
              severity="danger"
            />
          </div>
          <Button
            label="Segna tutte come lette"
            variant="outlined"
            size="small"
            :disabled="!unreadCount"
            :loading="markingAll"
            @click="markAllAsRead()"
          >
            <template #icon><Check /></template>
          </Button>
        </div>
      </template>

      <template #content>
        <div class="flex flex-wrap items-center gap-3 px-5 py-3">
          <SelectButton
            v-model="status"
            :options="optionsStatus"
            optionLabel="label"
            optionValue="value"
            :allowEmpty="false"
            size="small"
          />
          <Select
            v-model="type"
            :options="optionsTipo"
            optionLabel="label"
            optionValue="value"
            placeholder="Tutti i tipi"
            showClear
            size="small"
            class="w-48"
          />
          <span v-if="totale != null" class="text-muted-color ml-auto text-sm">
            {{ totale }} {{ totale === 1 ? "notifica" : "notifiche" }}
          </span>
        </div>
        <Divider class="m-0!" />

        <div ref="scroller" class="h-[calc(100vh-17rem)] overflow-y-auto">
          <div v-if="isPending" class="flex flex-col gap-4 p-5">
            <div v-for="i in 6" :key="i" class="flex gap-3">
              <Skeleton shape="circle" size="2rem" />
              <div class="flex flex-1 flex-col gap-2">
                <Skeleton width="40%" />
                <Skeleton width="80%" />
              </div>
            </div>
          </div>

          <div
            v-else-if="!notifiche.length"
            class="text-muted-color flex h-full flex-col items-center justify-center gap-2"
          >
            <Bell class="size-8" />
            <span>
              {{
                status || type
                  ? "Nessuna notifica con i filtri selezionati"
                  : "Nessuna notifica"
              }}
            </span>
          </div>

          <template v-else>
            <section v-for="g in gruppi" :key="g.label">
              <h3
                class="bg-surface-0 dark:bg-surface-900 text-muted-color sticky top-0 z-1 px-5 py-2 text-xs font-semibold uppercase"
              >
                {{ g.label }}
              </h3>
              <ul>
                <li v-for="n in g.items" :key="n.id">
                  <NotificaItem :notifica="n" @click="open" />
                </li>
              </ul>
            </section>

            <div v-if="isFetchingNextPage" class="flex justify-center p-4">
              <ProgressSpinner class="size-6!" :strokeWidth="6" />
            </div>
          </template>
        </div>
      </template>
    </Card>
  </div>
</template>
