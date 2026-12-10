// Next.js resolves this module on Vercel. Vinext continues using the native D1 binding.
import { postgresBridge5 } from './bridge5-postgres';

const connection = process.env.BRIDGE5_DATABASE_URL;
export const env = { DB: connection ? postgresBridge5(connection) : undefined };
