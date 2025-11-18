import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check, AlertTriangle } from "lucide-react";
import type { Product } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ProductCardProps {
  product: Product;
  index: number;
}

export function ProductCard({ product, index }: ProductCardProps) {
  const [price, setPrice] = useState<string>("");
  const [quantity, setQuantity] = useState<string>("");
  const [total, setTotal] = useState<number>(0);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  useEffect(() => {
    const p = parseFloat(price) || 0;
    const q = parseInt(quantity) || 0;
    setTotal(p * q);
  }, [price, quantity]);

  const completeMutation = useMutation({
    mutationFn: async ({ qty, prc }: { qty: number; prc: number }) => {
      return await apiRequest("POST", `/api/products/${product.id}/complete`, {
        quantity: qty,
        price: prc,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Амжилттай",
        description: `${quantity} ширхэг ${product.name} зарагдлаа`,
      });
      setPrice("");
      setQuantity("");
      setTotal(0);
    },
    onError: (error: any) => {
      toast({
        title: "Алдаа",
        description: error.message || "Гүйлгээ хийхэд алдаа гарлаа",
        variant: "destructive",
      });
    },
  });

  const handleComplete = () => {
    const qty = parseInt(quantity);
    const prc = parseFloat(price);
    
    if (!qty || qty <= 0) {
      toast({
        title: "Анхаар",
        description: "Тоо ширхгээ оруулна уу",
        variant: "destructive",
      });
      return;
    }
    if (!prc || prc <= 0) {
      toast({
        title: "Анхаар",
        description: "Үнээ оруулна уу",
        variant: "destructive",
      });
      return;
    }
    if (qty > product.currentInventory) {
      toast({
        title: "Анхаар",
        description: `Агуулахад зөвхөн ${product.currentInventory} ширхэг байна`,
        variant: "destructive",
      });
      return;
    }
    completeMutation.mutate({ qty, prc });
  };

  return (
    <Card className="p-6 hover-elevate">
      <div className="flex items-start gap-4">
        <Badge
          variant="secondary"
          className="h-8 w-8 rounded-full flex items-center justify-center shrink-0 text-sm font-medium"
          data-testid={`badge-index-${product.id}`}
        >
          {index}
        </Badge>
        <div className="flex-1 space-y-4">
          <div>
            <div className="flex items-center gap-2">
              <h3
                className="text-lg font-medium text-foreground"
                data-testid={`text-product-name-${product.id}`}
              >
                {product.name}
              </h3>
              {product.currentInventory <= 10 && product.currentInventory > 0 && (
                <Badge
                  variant="secondary"
                  className="gap-1 bg-yellow-100 text-yellow-800 border-yellow-200"
                  data-testid={`badge-low-stock-${product.id}`}
                >
                  <AlertTriangle className="h-3 w-3" />
                  Бага
                </Badge>
              )}
              {product.currentInventory === 0 && (
                <Badge
                  variant="destructive"
                  className="gap-1"
                  data-testid={`badge-out-of-stock-${product.id}`}
                >
                  Дууссан
                </Badge>
              )}
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Үлдэгдэл: {product.currentInventory} ширхэг
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="text-sm font-medium text-foreground block mb-2">
                Үнэ
              </label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="₮"
                className="h-12 text-right"
                data-testid={`input-price-${product.id}`}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-2">
                Тоо ширхэг
              </label>
              <Input
                type="number"
                min="0"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                placeholder="0"
                className="h-12 text-right"
                data-testid={`input-quantity-${product.id}`}
              />
            </div>
            <div>
              <label className="text-sm font-medium text-foreground block mb-2">
                Нийт дүн
              </label>
              <div
                className="h-12 px-4 rounded-md bg-muted flex items-center justify-end text-foreground font-semibold text-lg"
                data-testid={`text-total-${product.id}`}
              >
                ₮{total.toLocaleString()}
              </div>
            </div>
          </div>

          <Button
            onClick={handleComplete}
            disabled={completeMutation.isPending || !quantity || !price}
            className="w-full h-12 gap-2"
            data-testid={`button-complete-${product.id}`}
          >
            <Check className="h-4 w-4" />
            {completeMutation.isPending ? "Боловсруулж байна..." : "Дуусгах"}
          </Button>
        </div>
      </div>
    </Card>
  );
}
