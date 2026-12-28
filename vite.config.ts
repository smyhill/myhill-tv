import episodes from "./src/episodes.json";
import { inventory, type Episode } from "./scripts/media";
import { defineConfig } from "vite";
import { weather } from "./functions/api/weather";
const store = new Map<string, Response>();
export default defineConfig({
  build: { target: "es2022" },
  plugins: [
    {
      name: "public-inventory",
      async buildStart() {
        await inventory(episodes as Episode[]);
      },
    },
    {
      name: "bethesda",
      configureServer(server) {
        server.middlewares.use("/api/weather", async (_req, res) => {
          const r = await weather(new Request("http://localhost/api/weather"), {
            async match(k) {
              return store.get(String(k))?.clone();
            },
            async put(k, v) {
              store.set(String(k), v);
            },
          });
          res.statusCode = r.status;
          r.headers.forEach((v, k) => res.setHeader(k, v));
          res.end(await r.text());
        });
      },
    },
  ],
});
