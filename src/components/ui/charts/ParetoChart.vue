<script setup lang="ts">
import { computed } from "vue";
import VueApexCharts from "vue3-apexcharts/core";
import "apexcharts/bar";
import "apexcharts/line";
import "apexcharts/features/annotations";
import type { ApexOptions } from "apexcharts";

export interface ParetoItem {
  label: string;
  value: number;
}

const props = withDefaults(
  defineProps<{
    items: ParetoItem[];
    title?: string;
    height?: number;
    /** Mostra solo le prime N barre (il cumulato resta calcolato sul totale) */
    limit?: number;
    barColor?: string;
    lineColor?: string;
    valueLabel?: string;
    maxLabelLength?: number;
  }>(),
  {
    title: "",
    height: 300,
    barColor: "#2f6fed",
    lineColor: "#e8890c",
    valueLabel: "Quantità",
    maxLabelLength: 14,
  },
);

const { current } = useThemePreset();
const isDark = computed(() => current.value !== "default");

/** Soglia della regola 80/20, disegnata sull'asse del cumulato */
const SOGLIA_PARETO = 80;

const total = computed(() => props.items.reduce((sum, i) => sum + i.value, 0));

const data = computed(() => {
  let acc = 0;
  const rows = [...props.items]
    .sort((a, b) => b.value - a.value)
    .map(({ label, value }) => {
      acc += value;
      return {
        label,
        value,
        cumulative: acc,
        cumulativePct: total.value ? Math.round((acc / total.value) * 100) : 0,
      };
    });
  return props.limit ? rows.slice(0, props.limit) : rows;
});

const truncate = (v: string) =>
  v.length > props.maxLabelLength
    ? `${v.slice(0, props.maxLabelLength - 1)}…`
    : v;

const series = computed(() => [
  {
    name: props.valueLabel,
    type: "column",
    data: data.value.map((d) => d.value),
  },
  {
    name: "Cumulato %",
    type: "line",
    data: data.value.map((d) => d.cumulativePct),
  },
]);

// Colori risolti dal tema PrimeVue (aggiornati al cambio light/dark)
const colors = useThemeColors({
  text: "--p-text-color",
  border: "--p-content-border-color",
  background: "--p-content-background",
});

function themeColor(name: keyof typeof colors.value, fallback: string) {
  return colors.value[name] || fallback;
}

const options = computed<ApexOptions>(() => ({
  chart: {
    background: "transparent",
    fontFamily: "Roboto, sans-serif",
    foreColor: themeColor("text", "#181c1e"),
    toolbar: { show: false },
    animations: { enabled: true, speed: 500 },
  },
  theme: { mode: isDark.value ? "dark" : "light" },
  colors: [props.barColor, props.lineColor],
  plotOptions: {
    bar: {
      borderRadius: 4,
      borderRadiusApplication: "end",
      columnWidth: "60%",
    },
  },
  stroke: { width: [0, 3], curve: "monotoneCubic" },
  markers: { size: [0, 4], strokeWidth: 0, hover: { sizeOffset: 2 } },
  dataLabels: { enabled: false },
  legend: { show: false },
  grid: {
    borderColor: themeColor("border", "#bec8cc"),
    strokeDashArray: 2,
  },
  xaxis: {
    categories: data.value.map((d) => d.label),
    labels: {
      formatter: (v: string) => truncate(String(v ?? "")),
      rotate: -35,
      trim: false,
      hideOverlappingLabels: false,
    },
    axisTicks: { show: false },
    tooltip: { enabled: false },
  },
  // Asse sinistro 0..totale: l'altezza delle barre è confrontabile con il cumulato
  yaxis: [
    {
      min: 0,
      max: total.value || 1,
      tickAmount: 5,
      forceNiceScale: false,
      labels: { formatter: (v: number) => `${Math.round(v)}` },
    },
    {
      opposite: true,
      min: 0,
      max: 100,
      tickAmount: 5,
      labels: { formatter: (v: number) => `${Math.round(v)}%` },
    },
  ],
  annotations: {
    yaxis: [
      {
        y: SOGLIA_PARETO,
        yAxisIndex: 1,
        borderColor: props.lineColor,
        strokeDashArray: 4,
        opacity: 0.6,
        label: {
          text: `${SOGLIA_PARETO}%`,
          position: "left",
          textAnchor: "start",
          borderWidth: 0,
          style: { background: "transparent", color: props.lineColor },
        },
      },
    ],
  },
  tooltip: {
    shared: true,
    intersect: false,
    // Nel tooltip il nome completo, sull'asse quello troncato
    x: {
      formatter: (_v: number, { dataPointIndex }: any) =>
        data.value[dataPointIndex]?.label ?? "",
    },
    y: {
      formatter: (v: number, { seriesIndex, dataPointIndex }: any) =>
        seriesIndex === 1
          ? `${v}% (${data.value[dataPointIndex]?.cumulative ?? 0})`
          : `${v}`,
    },
  },
}));
</script>

<template>
  <section class="pareto">
    <h3 v-if="title" class="pareto__title">{{ title }}</h3>
    <p v-if="!data.length" class="pareto__empty">Nessun dato</p>
    <VueApexCharts
      v-else
      type="line"
      :height="height"
      :options="options"
      :series="series"
    />
  </section>
</template>

<style scoped>
.pareto {
  width: 100%;
}
.pareto__title {
  margin: 0 0 8px;
  font-size: 14px;
}
.pareto__empty {
  color: var(--muted, #6b7585);
}
</style>
