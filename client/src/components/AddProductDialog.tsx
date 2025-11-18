import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertProductSchema, type InsertProduct } from "@shared/schema";
import { Plus } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

const CATEGORIES = [
  "Хоол хүнс",
  "Ундаа",
  "Цэвэр ариун цэвэр",
  "Хувцас",
  "Бусад",
];

export function AddProductDialog() {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<InsertProduct>({
    resolver: zodResolver(insertProductSchema),
    defaultValues: {
      name: "",
      category: "",
      initialInventory: 0,
    },
  });

  const createProductMutation = useMutation({
    mutationFn: async (data: InsertProduct) => {
      return await apiRequest("POST", "/api/products", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Амжилттай",
        description: "Бараа амжилттай нэмэгдлээ",
      });
      form.reset();
      setOpen(false);
    },
    onError: () => {
      toast({
        title: "Алдаа",
        description: "Бараа нэмэхэд алдаа гарлаа",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: InsertProduct) => {
    createProductMutation.mutate(data);
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-add-product" className="gap-2">
          <Plus className="h-4 w-4" />
          Шинэ Бараа Нэмэх
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl font-semibold">
            Шинэ Бараа Нэмэх
          </DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium">
                    Барааны нэр
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      data-testid="input-product-name"
                      placeholder="Барааны нэрээ оруулна уу"
                      className="h-12"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium">
                    Ангилал
                  </FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger
                        className="h-12"
                        data-testid="select-category"
                      >
                        <SelectValue placeholder="Ангилал сонгоно уу" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {CATEGORIES.map((category) => (
                        <SelectItem key={category} value={category}>
                          {category}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="initialInventory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-base font-medium">
                    Анхны тоо ширхэг
                  </FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      data-testid="input-initial-inventory"
                      type="number"
                      min="0"
                      placeholder="Тоо ширхгээ оруулна уу"
                      className="h-12"
                      onChange={(e) =>
                        field.onChange(parseInt(e.target.value) || 0)
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              data-testid="button-submit-product"
              className="w-full h-12"
              disabled={createProductMutation.isPending}
            >
              {createProductMutation.isPending ? "Нэмж байна..." : "Нэмэх"}
            </Button>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
