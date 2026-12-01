export default function manifest() {
  return {
    name: "Lunar Tracker",
    short_name: "Lunar Tracker",
    description: "Track 30-day Hijri calendar grids and integrate native lunar date tracking APIs into your apps.",
    start_url: "/",
    display: "standalone",
    background_color: "#102421",
    theme_color: "#102421",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
