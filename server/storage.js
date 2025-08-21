import 'dotenv/config';
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { eq } from "drizzle-orm";
import { factories, shops, machines } from "../shared/schema.js";

const { Pool } = pg;
const pool = new Pool({
  host: process.env.PGHOST || 'localhost',
  port: Number(process.env.PGPORT || 5432),
  database: process.env.PGDATABASE || 'projectdb',
  user: process.env.PGUSER || 'postgres',
  password: process.env.PGPASSWORD || 'postgres',
});

const db = drizzle(pool);

export class DatabaseStorage {
  // Factory CRUD
  async getFactories() {
    return await db.select().from(factories).orderBy(factories.id);
  }

  async createFactory(factory) {
    const [created] = await db.insert(factories).values(factory).returning();
    return created;
  }

  async updateFactory(id, factory) {
    const [updated] = await db.update(factories).set(factory).where(eq(factories.id, id)).returning();
    return updated;
  }

  async deleteFactory(id) {
    await db.delete(factories).where(eq(factories.id, id));
  }

  // Shop CRUD
  async getShopsByFactory(factoryId) {
    return await db.select().from(shops).where(eq(shops.factory_id, factoryId)).orderBy(shops.id);
  }

  async createShop(shop) {
    const [created] = await db.insert(shops).values(shop).returning();
    return created;
  }

  async updateShop(id, shop) {
    const [updated] = await db.update(shops).set(shop).where(eq(shops.id, id)).returning();
    return updated;
  }

  async deleteShop(id) {
    await db.delete(shops).where(eq(shops.id, id));
  }

  // Machine CRUD
  async getMachinesByShop(shopId) {
    return await db.select().from(machines).where(eq(machines.shop_id, shopId)).orderBy(machines.id);
  }

  async createMachine(machine) {
    // Generate a table name if not provided
    const tableName = machine.table_name || `machine_${machine.name.toLowerCase().replace(/[^a-z0-9_]/g, '_')}`;
    
    const [created] = await db.insert(machines).values({
      ...machine,
      table_name: tableName,
    }).returning();
    return created;
  }

  async updateMachine(id, machine) {
    const [updated] = await db.update(machines).set(machine).where(eq(machines.id, id)).returning();
    return updated;
  }

  async deleteMachine(id) {
    await db.delete(machines).where(eq(machines.id, id));
  }
}

// Initialize database tables
export async function initializeDatabase() {
  try {
    // Ensure expected columns exist (self-healing for legacy DBs)
    await ensureCreatedAtColumns();

    // Test database connection
    await db.select().from(factories).limit(1);
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Database connection failed:", error);
  }
}

export const storage = new DatabaseStorage();

async function ensureCreatedAtColumns() {
  const checks = [
    { table: "factories", column: "created_at", typeSql: "timestamp with time zone", defaultSql: "DEFAULT now()" },
    { table: "shops", column: "created_at", typeSql: "timestamp with time zone", defaultSql: "DEFAULT now()" },
    { table: "machines", column: "created_at", typeSql: "timestamp with time zone", defaultSql: "DEFAULT now()" },
  ];

  for (const { table, column, typeSql, defaultSql } of checks) {
    const existsResult = await pool.query(
      `SELECT 1 FROM information_schema.columns WHERE table_schema = 'public' AND table_name = $1 AND column_name = $2 LIMIT 1`,
      [table, column],
    );

    if (existsResult.rowCount === 0) {
      await pool.query(
        `ALTER TABLE ${table} ADD COLUMN ${column} ${typeSql} ${defaultSql}`,
      );
      console.log(`Added missing column ${table}.${column}`);
    }
  }
}