import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertProductSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/products", async (req, res) => {
    try {
      const products = await storage.getAllProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ message: "Барааг ачааллахад алдаа гарлаа" });
    }
  });

  app.post("/api/products", async (req, res) => {
    try {
      const data = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(data);
      res.status(201).json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          message: "Мэдээллийн алдаа",
          errors: error.errors,
        });
      } else {
        res.status(500).json({ message: "Бараа үүсгэхэд алдаа гарлаа" });
      }
    }
  });

  app.patch("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const updateSchema = z.object({
        name: z.string().optional(),
        initialInventory: z.number().int().min(0).optional(),
      });

      const updates = updateSchema.parse(req.body);
      const product = await storage.updateProduct(id, updates);

      if (!product) {
        res.status(404).json({ message: "Бараа олдсонгүй" });
        return;
      }

      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          message: "Мэдээллийн алдаа",
          errors: error.errors,
        });
      } else if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Бараа шинэчлэхэд алдаа гарлаа" });
      }
    }
  });

  app.post("/api/products/:id/complete", async (req, res) => {
    try {
      const { id } = req.params;
      const schema = z.object({
        quantity: z.number().int().min(1),
        price: z.number().min(0),
      });

      const { quantity, price } = schema.parse(req.body);
      
      const productBefore = await storage.getProduct(id);
      if (!productBefore) {
        res.status(404).json({ message: "Бараа олдсонгүй" });
        return;
      }

      const product = await storage.subtractInventory(id, quantity);
      if (!product) {
        res.status(404).json({ message: "Бараа олдсонгүй" });
        return;
      }

      const total = price * quantity;
      await storage.createTransaction({
        productId: product.id,
        productName: product.name,
        quantity,
        price: price.toString(),
        total: total.toString(),
      });

      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        res.status(400).json({
          message: "Мэдээллийн алдаа",
          errors: error.errors,
        });
      } else if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Гүйлгээ хийхэд алдаа гарлаа" });
      }
    }
  });

  app.delete("/api/products/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteProduct(id);
      
      if (!deleted) {
        res.status(404).json({ message: "Бараа олдсонгүй" });
        return;
      }

      res.json({ message: "Бараа амжилттай устгагдлаа" });
    } catch (error) {
      res.status(500).json({ message: "Бараа устгахад алдаа гарлаа" });
    }
  });

  app.get("/api/transactions", async (req, res) => {
    try {
      const transactions = await storage.getAllTransactions();
      res.json(transactions);
    } catch (error) {
      res.status(500).json({ message: "Гүйлгээний түүх ачааллахад алдаа гарлаа" });
    }
  });

  app.delete("/api/transactions/:id", async (req, res) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteTransaction(id);
      
      if (!deleted) {
        res.status(404).json({ message: "Гүйлгээ олдсонгүй" });
        return;
      }

      res.json({ message: "Гүйлгээ амжилттай буцаагдлаа" });
    } catch (error) {
      if (error instanceof Error) {
        res.status(400).json({ message: error.message });
      } else {
        res.status(500).json({ message: "Гүйлгээ буцаахад алдаа гарлаа" });
      }
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
