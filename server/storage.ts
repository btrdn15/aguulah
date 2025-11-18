import { type Product, type InsertProduct, type Transaction, type InsertTransaction } from "@shared/schema";
import { db } from "./db";
import { products, transactions } from "@shared/schema";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  getAllProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(
    id: string,
    updates: { name?: string; initialInventory?: number }
  ): Promise<Product | undefined>;
  subtractInventory(id: string, quantity: number): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getAllTransactions(): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<boolean>;
}

export class DbStorage implements IStorage {
  async getAllProducts(): Promise<Product[]> {
    return await db.select().from(products).orderBy(products.createdAt);
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const result = await db.select().from(products).where(eq(products.id, id));
    return result[0];
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const result = await db
      .insert(products)
      .values({
        ...insertProduct,
        currentInventory: insertProduct.initialInventory,
      })
      .returning();
    return result[0];
  }

  async updateProduct(
    id: string,
    updates: { name?: string; initialInventory?: number }
  ): Promise<Product | undefined> {
    const product = await this.getProduct(id);
    if (!product) {
      return undefined;
    }

    if (updates.initialInventory !== undefined) {
      const soldQuantity = product.initialInventory - product.currentInventory;
      if (updates.initialInventory < soldQuantity) {
        throw new Error(
          `Анхны тоо ширхэг зарагдсан хэмжээнээс (${soldQuantity}) бага байж болохгүй`
        );
      }
    }

    const updatedValues: any = {};
    if (updates.name !== undefined) {
      updatedValues.name = updates.name;
    }
    if (updates.initialInventory !== undefined) {
      const soldQuantity = product.initialInventory - product.currentInventory;
      updatedValues.initialInventory = updates.initialInventory;
      updatedValues.currentInventory = updates.initialInventory - soldQuantity;
    }

    const result = await db
      .update(products)
      .set(updatedValues)
      .where(eq(products.id, id))
      .returning();
    
    return result[0];
  }

  async subtractInventory(
    id: string,
    quantity: number
  ): Promise<Product | undefined> {
    const product = await this.getProduct(id);
    if (!product) {
      return undefined;
    }

    if (quantity > product.currentInventory) {
      throw new Error(
        `Агуулахад зөвхөн ${product.currentInventory} ширхэг байна`
      );
    }

    const result = await db
      .update(products)
      .set({
        currentInventory: product.currentInventory - quantity,
      })
      .where(eq(products.id, id))
      .returning();

    return result[0];
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const result = await db
      .insert(transactions)
      .values(insertTransaction)
      .returning();
    return result[0];
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id)).returning();
    return result.length > 0;
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return await db.select().from(transactions).orderBy(desc(transactions.createdAt));
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const result = await db.select().from(transactions).where(eq(transactions.id, id));
    return result[0];
  }

  async deleteTransaction(id: string): Promise<boolean> {
    const transaction = await this.getTransaction(id);
    if (!transaction) {
      return false;
    }

    const timeSinceTransaction = Date.now() - new Date(transaction.createdAt).getTime();
    const fiveMinutesInMs = 5 * 60 * 1000;
    
    if (timeSinceTransaction > fiveMinutesInMs) {
      throw new Error("Гүйлгээ хийгдсээс 5 минут өнгөрсөн тул буцаах боломжгүй");
    }

    const product = await this.getProduct(transaction.productId);
    if (product) {
      await db
        .update(products)
        .set({
          currentInventory: product.currentInventory + transaction.quantity,
        })
        .where(eq(products.id, transaction.productId));
    }

    const result = await db.delete(transactions).where(eq(transactions.id, id)).returning();
    return result.length > 0;
  }
}

export const storage = new DbStorage();
