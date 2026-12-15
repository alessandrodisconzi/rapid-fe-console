<script setup lang="ts">
import VueApexCharts from "vue3-apexcharts/core";
import "apexcharts/bar";
import "apexcharts/donut";
import "apexcharts/features/legend";
import type { ApexOptions } from "apexcharts";

const { current } = useThemePreset();
const isDark = computed(() => current.value !== "default");

// Petrolio (vicino al brand) vs ambra: coppia ben distinguibile anche con
// deficit rosso-verde. Nel tema scuro tonalità più chiare per il contrasto.
const COLORI_SERIE = {
  light: { produzione: "#0e7490", collaudo: "#f59e0b" },
  dark: { produzione: "#22b8cf", collaudo: "#fbbf24" },
} as const;
const coloriSerie = computed(() => {
  const c = COLORI_SERIE[isDark.value ? "dark" : "light"];
  return [c.produzione, c.collaudo];
});

const emptyFilters = () => ({
  userId: null as number | null,
  // tipo: null as string | null,
  // statoCartellino: null as string | null,
  // dateField: "tempoInizio",
  dateFrom: null as Date | null,
  dateTo: null as Date | null,
});
const filters = ref(emptyFilters());

const { data: users } = useUsers();
const month = ref<Date>(dayjs().startOf("month").toDate());
const filterBody = computed<CartellinoFilter>(() => {
  const f = filters.value;
  return {
    user: f.userId ? { id: f.userId } : undefined,
    dateFrom: dayjs(month.value).startOf("month").format("YYYY-MM-DD"),
    dateTo: dayjs(month.value).endOf("month").format("YYYY-MM-DD"),
  };
});
const filter = refDebounced(filterBody, 400);

const { data: stats } = useCartelliniByUser(
  () => filter.value.user?.id,
  () => filter.value.dateFrom,
  () => filter.value.dateTo,
);

function getMonthDays(): string[] {
  const _dayjs = dayjs(month.value).endOf("month");
  const daysInMonth = _dayjs.daysInMonth();
  return Array.from({ length: daysInMonth }, (_, i) => {
    return _dayjs.subtract(i, "day").format("YYYY-MM-DD");
  }).reverse();
}

type Tipo = "PRODUZIONE" | "COLLAUDO";

function secondiPerTipo(cartellini: any[] = []) {
  const totali: Record<Tipo, number> = { PRODUZIONE: 0, COLLAUDO: 0 };

  console.log(cartellini);

  for (const { tempoInizio, tempoFine, tipo } of cartellini) {
    if (tipo in totali) {
      totali[tipo as Tipo] += getDuration(tempoInizio, tempoFine) / 1000;
    }
  }

  return totali;
}

const chartData = computed(() => {
  const daysOfMonth = getMonthDays();
  const statsByDay = new Map<string, any>(
    stats.value
      ?.filter(
        (s): s is CartellinoUserDto & { data: string } =>
          typeof s.data === "string",
      )
      .map((s) => [s.data, s] as [string, any]),
  );

  return daysOfMonth.map((day) => {
    const { PRODUZIONE, COLLAUDO } = secondiPerTipo(
      statsByDay.get(day)?.cartellini,
    );

    return {
      data: dayjs(day).format("DD"),
      produzione: PRODUZIONE,
      collaudo: COLLAUDO,
    };
  });
});

const pieData = computed(() => [
  {
    name: "Produzione",
    tempo: chartData.value.reduce((acc, d) => acc + d.produzione, 0),
  },
  {
    name: "Collaudo",
    tempo: chartData.value.reduce((acc, d) => acc + d.collaudo, 0),
  },
]);

function formatTooltip(val: any) {
  if (val > 0) {
    return formatDuration(val, "secondi", "compact", ["secondi"]);
  } else {
    return "Nessun tempo rilevato";
  }
}

// Colori risolti dal tema PrimeVue (aggiornati al cambio light/dark)
const colors = useThemeColors({
  text: "--p-text-color",
  border: "--p-content-border-color",
  background: "--p-content-background",
});

function themeColor(name: keyof typeof colors.value, fallback: string) {
  return colors.value[name] || fallback;
}

// Opzioni comuni ai due grafici, allineate al tema PrimeVue (anche dark)
const baseOptions = computed<ApexOptions>(() => ({
  chart: {
    background: "transparent",
    fontFamily: "inherit",
    foreColor: themeColor("text", "#334155"),
    toolbar: { show: false },
    animations: { enabled: true, speed: 500 },
  },
  theme: { mode: isDark.value ? "dark" : "light" },
  grid: {
    borderColor: themeColor("border", "#e2e8f0"),
    strokeDashArray: 4,
  },
  noData: { text: "Nessun tempo rilevato" },
}));

const barSeries = computed(() => [
  { name: "Produzione", data: chartData.value.map((d) => d.produzione) },
  { name: "Collaudo", data: chartData.value.map((d) => d.collaudo) },
]);

const barOptions = computed<ApexOptions>(() => ({
  ...baseOptions.value,
  chart: { ...baseOptions.value.chart, stacked: true },
  colors: coloriSerie.value,
  plotOptions: {
    bar: {
      borderRadius: 4,
      borderRadiusApplication: "end",
      borderRadiusWhenStacked: "last",
      columnWidth: "60%",
    },
  },
  dataLabels: { enabled: false },
  legend: { position: "bottom" },
  xaxis: {
    categories: chartData.value.map((d) => d.data),
    labels: { rotate: -45, hideOverlappingLabels: true },
    axisTicks: { show: false },
  },
  yaxis: {
    labels: {
      formatter: (val: number) =>
        formatDuration(val, "secondi", "compact", ["minuti", "secondi"]),
    },
  },
  tooltip: { shared: true, intersect: false, y: { formatter: formatTooltip } },
}));

const pieSeries = computed(() => pieData.value.map((d) => d.tempo));

const pieOptions = computed<ApexOptions>(() => ({
  ...baseOptions.value,
  labels: pieData.value.map((d) => d.name),
  colors: coloriSerie.value,
  stroke: { width: 4, colors: [themeColor("background", "#ffffff")] },
  legend: { position: "bottom" },
  dataLabels: { enabled: true, dropShadow: { enabled: false } },
  plotOptions: {
    pie: {
      donut: {
        size: "65%",
        labels: {
          show: true,
          value: { formatter: (val: string) => formatTooltip(Number(val)) },
          total: {
            show: true,
            label: "Totale",
            formatter: (w: any) =>
              formatTooltip(
                w.globals.seriesTotals.reduce(
                  (a: number, b: number) => a + b,
                  0,
                ),
              ),
          },
        },
      },
    },
  },
  tooltip: { y: { formatter: formatTooltip } },
}));
</script>
<template>
  <div class="flex flex-wrap gap-3">
    <Select
      v-model="filters.userId"
      :options="users ?? []"
      :optionLabel="(user) => `${user.name} ${user.lastName}`"
      :optionValue="(user) => user.id"
      placeholder="Utente"
      filter
      class="flex-1 max-w-72"
    />
    <DatePicker
      v-model="month"
      view="month"
      dateFormat="mm/yy"
      :manualInput="false"
    />
  </div>
  <!-- Barre 2/3, donut 1/3; su schermi stretti uno sotto l'altro.
       min-w-0 permette ad ApexCharts di ridimensionarsi dentro la griglia -->
  <div class="grid grid-cols-1 gap-3 lg:grid-cols-3">
    <div class="min-w-0 lg:col-span-2">
      <VueApexCharts
        type="bar"
        height="400"
        :options="barOptions"
        :series="barSeries"
      />
    </div>
    <div class="min-w-0">
      <VueApexCharts
        type="donut"
        height="400"
        :options="pieOptions"
        :series="pieSeries"
      />
    </div>
  </div>
</template>

<style scoped></style>
