import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const products = pgTable("products", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  initialInventory: integer("initial_inventory").notNull(),
  currentInventory: integer("current_inventory").notNull(),
});

export const insertProductSchema = createInsertSchema(products)
  .omit({
    id: true,
    currentInventory: true,
  })
  .extend({
    initialInventory: z.number().int().min(0, "Тоо ширхэг 0-ээс их байх ёстой"),
  });

export type InsertProduct = z.infer<typeof insertProductSchema>;
export type Product = typeof products.$inferSelect;
