import { Pool } from "pg";

const g = globalThis as unknown as { pmPool?: Pool };

export const pool =
  g.pmPool ?? (g.pmPool = new Pool({ connectionString: process.env.DATABASE_URL, max: 5 }));
