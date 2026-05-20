import type { Config } from "tailwindcss";
import preset from "@garageiq/config/tailwind";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx}",
    "../../packages/ui/src/**/*.{js,ts,jsx,tsx}",
  ],
  darkMode: "class",
  presets: [preset],
};

export default config;
