import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Pencil, Check, X } from "lucide-react";
import type { Product } from "@shared/schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface WarehouseProductCardProps {
  product: Product;
}

export function WarehouseProductCard({ product }: WarehouseProductCardProps) {
  const [isEditingName, setIsEditingName] = useState(false);
  const [isEditingInventory, setIsEditingInventory] = useState(false);
  const [editedName, setEditedName] = useState(product.name);
  const [editedInventory, setEditedInventory] = useState(
    product.initialInventory.toString()
  );
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: { name?: string; initialInventory?: number }) => {
      return await apiRequest("PATCH", `/api/products/${product.id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Амжилттай",
        description: "Мэдээлэл шинэчлэгдлээ",
      });
      setIsEditingName(false);
      setIsEditingInventory(false);
    },
    onError: () => {
      toast({
        title: "Алдаа",
        description: "Мэдээлэл шинэчлэхэд алдаа гарлаа",
        variant: "destructive",
      });
    },
  });

  const handleSaveName = () => {
    if (editedName.trim() && editedName !== product.name) {
      updateMutation.mutate({ name: editedName.trim() });
    } else {
      setIsEditingName(false);
      setEditedName(product.name);
    }
  };

  const handleSaveInventory = () => {
    const newInventory = parseInt(editedInventory);
    if (!isNaN(newInventory) && newInventory >= 0) {
      updateMutation.mutate({ initialInventory: newInventory });
    } else {
      setIsEditingInventory(false);
      setEditedInventory(product.initialInventory.toString());
    }
  };

  const handleCancelName = () => {
    setIsEditingName(false);
    setEditedName(product.name);
  };

  const handleCancelInventory = () => {
    setIsEditingInventory(false);
    setEditedInventory(product.initialInventory.toString());
  };

  return (
    <Card className="p-6 hover-elevate" data-testid={`card-warehouse-${product.id}`}>
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            {isEditingName ? (
              <div className="flex items-center gap-2">
                <Input
                  value={editedName}
                  onChange={(e) => setEditedName(e.target.value)}
                  className="h-10"
                  data-testid={`input-edit-name-${product.id}`}
                  autoFocus
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleSaveName}
                  disabled={updateMutation.isPending}
                  data-testid={`button-save-name-${product.id}`}
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleCancelName}
                  disabled={updateMutation.isPending}
                  data-testid={`button-cancel-name-${product.id}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h3
                  className="text-lg font-medium text-foreground"
                  data-testid={`text-warehouse-name-${product.id}`}
                >
                  {product.name}
                </h3>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setIsEditingName(true)}
                  className="h-8 w-8"
                  data-testid={`button-edit-name-${product.id}`}
                >
                  <Pencil className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted-foreground">Анхны тоо:</span>
            {isEditingInventory ? (
              <div className="flex items-center gap-2">
                <Input
                  type="number"
                  min="0"
                  value={editedInventory}
                  onChange={(e) => setEditedInventory(e.target.value)}
                  className="h-10 w-32 text-right"
                  data-testid={`input-edit-inventory-${product.id}`}
                  autoFocus
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleSaveInventory}
                  disabled={updateMutation.isPending}
                  data-testid={`button-save-inventory-${product.id}`}
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={handleCancelInventory}
                  disabled={updateMutation.isPending}
                  data-testid={`button-cancel-inventory-${product.id}`}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <span
                  className="text-base font-medium"
                  data-testid={`text-initial-inventory-${product.id}`}
                >
                  {product.initialInventory} ширхэг
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setIsEditingInventory(true)}
                  className="h-8 w-8"
                  data-testid={`button-edit-inventory-${product.id}`}
                >
                  <Pencil className="h-3 w-3" />
                </Button>
              </div>
            )}
          </div>

          <div className="flex items-baseline justify-between pt-2 border-t">
            <span className="text-sm text-muted-foreground">
              Одоогийн үлдэгдэл:
            </span>
            <span
              className="text-3xl font-semibold text-foreground"
              data-testid={`text-current-inventory-${product.id}`}
            >
              {product.currentInventory}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
}
