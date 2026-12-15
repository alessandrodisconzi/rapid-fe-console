<script setup lang="ts">
import { Times } from "@primeicons/vue";

const emits = defineEmits<{
  (e: "clear"): void;
  (e: "today"): void;
  (e: "preselectDateRange", range: { from: Date; to: Date }): void;
}>();

function preselectDateRange(range: "week" | "month" | "quarter") {
  const today = dayjs();
  switch (range) {
    case "week":
      emits("preselectDateRange", {
        from: today.startOf("week").toDate(),
        to: today.endOf("week").toDate(),
      });
      break;
    case "month":
      emits("preselectDateRange", {
        from: today.startOf("month").toDate(),
        to: today.endOf("month").toDate(),
      });
      break;
    case "quarter":
      emits("preselectDateRange", {
        from: today.startOf("quarter").toDate(),
        to: today.endOf("quarter").toDate(),
      });
      break;
  }
}
</script>

<template>
  <div class="flex justify-between w-full">
    <div class="flex gap-2">
      <Button
        size="small"
        severity="secondary"
        @click="preselectDateRange('week')"
        >Settimana</Button
      >
      <Button
        size="small"
        severity="secondary"
        @click="preselectDateRange('month')"
        >Mese</Button
      >
      <Button
        size="small"
        severity="secondary"
        @click="preselectDateRange('quarter')"
        >Trimestre</Button
      >
    </div>
    <div class="flex gap-2">
      <Button size="small" @click="emits('today')" variant="outlined"
        >Oggi</Button
      >
      <Button
        size="small"
        severity="danger"
        variant="text"
        @click="emits('clear')"
      >
        <Times />
      </Button>
    </div>
  </div>
</template>

<style scoped></style>
