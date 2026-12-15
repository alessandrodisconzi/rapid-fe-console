// src/themes/presets.ts
import { definePreset } from "@primeuix/themes";
import Aura from "@primeuix/themes/aura";

export const RapidPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: "#f2f7f8",
      100: "#c2dbe0",
      200: "#92bec7",
      300: "#62a1ae",
      400: "#318495",
      500: "#01677c",
      600: "#015869",
      700: "#014857",
      800: "#013944",
      900: "#002932",
      950: "#001a1f",
    },
  },
});

export const RapidDarkPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: "#f6fbf7",
      100: "#d1ecda",
      200: "#adddbc",
      300: "#89cd9f",
      400: "#65be81",
      500: "#41af64",
      600: "#379555",
      700: "#2e7b46",
      800: "#246037",
      900: "#1a4628",
      950: "#102c19",
    },
    colorScheme: {
      dark: {
        primary: {
          color: "{primary.400}",
          contrastColor: "{surface.900}",
          hoverColor: "{primary.300}",
          activeColor: "{primary.200}",
        },
      },
    },
  },
});

export const presets = {
  default: RapidPreset,
  dark: RapidDarkPreset,
} as const;

export type PresetName = keyof typeof presets;
