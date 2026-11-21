import type { MetadataRoute } from "next";

// Lets phones install RentEase like an app ("Add to Home Screen").
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RentEase",
    short_name: "RentEase",
    description: "Rooms, tenants, bills and payments in one place.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#f4fafa",
    theme_color: "#006a6a",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
