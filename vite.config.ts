// @lovable.dev/vite-tanstack-config sudah menyediakan plugin yang dibutuhkan.
// Jangan menambahkan plugin secara manual agar tidak terjadi duplikasi.

import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Menggunakan server entry khusus dari proyek.
    server: {
      entry: "server",
    },

    // Mengaktifkan prerender agar halaman publik
    // dapat dibuat menjadi file HTML statis.
    prerender: {
      enabled: true,
      autoSubfolderIndex: true,
      autoStaticPathsDiscovery: true,
      crawlLinks: true,
    },
  },
});
