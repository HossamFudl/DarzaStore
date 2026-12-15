// The MSW worker file is only for mock mode. Remove it so the production build never ships it.
import { rmSync } from "node:fs";
rmSync(new URL("../public/mockServiceWorker.js", import.meta.url), { force: true });
