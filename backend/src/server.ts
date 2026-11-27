import app from "./app.js";
import { env } from "./config/env.js";

app.listen(env.PORT, () => {
  console.log(`[server] Server running on port ${env.PORT}`);
  console.log("[server] Environment validated");
});
