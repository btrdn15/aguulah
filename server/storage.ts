import { type Product, type InsertProduct } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getAllProducts(): Promise<Product[]>;
  getProduct(id: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(
    id: string,
    updates: { name?: string; initialInventory?: number }
  ): Promise<Product | undefined>;
  subtractInventory(id: string, quantity: number): Promise<Product | undefined>;
}

export class MemStorage implements IStorage {
  private products: Map<string, Product>;

  constructor() {
    this.products = new Map();
  }

  async getAllProducts(): Promise<Product[]> {
    return Array.from(this.products.values());
  }

  async getProduct(id: string): Promise<Product | undefined> {
    return this.products.get(id);
  }

  async createProduct(insertProduct: InsertProduct): Promise<Product> {
    const id = randomUUID();
    const product: Product = {
      ...insertProduct,
      id,
      currentInventory: insertProduct.initialInventory,
    };
    this.products.set(id, product);
    return product;
  }

  async updateProduct(
    id: string,
    updates: { name?: string; initialInventory?: number }
  ): Promise<Product | undefined> {
    const product = this.products.get(id);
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

    const updatedProduct: Product = {
      ...product,
      ...(updates.name !== undefined && { name: updates.name }),
      ...(updates.initialInventory !== undefined && {
        initialInventory: updates.initialInventory,
        currentInventory:
          updates.initialInventory -
          (product.initialInventory - product.currentInventory),
      }),
    };

    this.products.set(id, updatedProduct);
    return updatedProduct;
  }

  async subtractInventory(
    id: string,
    quantity: number
  ): Promise<Product | undefined> {
    const product = this.products.get(id);
    if (!product) {
      return undefined;
    }

    if (quantity > product.currentInventory) {
      throw new Error(
        `Агуулахад зөвхөн ${product.currentInventory} ширхэг байна`
      );
    }

    const updatedProduct: Product = {
      ...product,
      currentInventory: product.currentInventory - quantity,
    };

    this.products.set(id, updatedProduct);
    return updatedProduct;
  }
}

export const storage = new MemStorage();
