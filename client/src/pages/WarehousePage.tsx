import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Package, Download } from "lucide-react";
import { WarehouseProductCard } from "@/components/WarehouseProductCard";
import { AddProductDialog } from "@/components/AddProductDialog";
import type { Product } from "@shared/schema";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { exportProductsToCSV } from "@/lib/csv";

export default function WarehousePage() {
  const { data: products, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const handleExport = () => {
    if (products) {
      exportProductsToCSV(products);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-50 border-b bg-card shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/">
              <Button variant="ghost" size="icon" data-testid="button-back">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-2xl font-semibold text-foreground">Агуулах</h1>
          </div>
          <div className="flex items-center gap-4">
            {products && products.length > 0 && (
              <Button
                variant="outline"
                onClick={handleExport}
                className="gap-2"
                data-testid="button-export-products"
              >
                <Download className="h-4 w-4" />
                CSV татах
              </Button>
            )}
            <AddProductDialog />
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-48 w-full" />
            ))}
          </div>
        ) : products && products.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {products.map((product) => (
              <WarehouseProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Package className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              Агуулах хоосон байна
            </h3>
            <p className="text-muted-foreground mb-6">
              Эхлэхийн тулд шинэ бараа нэмнэ үү
            </p>
            <AddProductDialog />
          </div>
        )}
      </main>
    </div>
  );
}
