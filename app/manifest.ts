import type { MetadataRoute } from "next";
import { appConfig } from "@/app.config";

// Tells phones how to install the app: its name, icon and full-screen view.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: appConfig.name,
    short_name: appConfig.name,
    description: appConfig.tagline,
    start_url: "/",
    scope: "/",
    // "standalone" hides the browser bars but keeps the phone's clock and battery.
    display: "standalone",
    background_color: "#f3f6ef",
    theme_color: "#f3f6ef",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
