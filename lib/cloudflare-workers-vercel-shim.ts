// Vinext uses its local D1 binding. Next.js resolves this module on Vercel.
import { postgresBridge5 } from './bridge5-postgres';

let database: ReturnType<typeof postgresBridge5> | undefined;

export const env = {
  get DB() {
    // Defer parsing until the route can handle failure. Reuse the successful pool.
    const connection = process.env.BRIDGE5_DATABASE_URL;
    if (!connection) return undefined;
    return database ??= postgresBridge5(connection);
  },
};
