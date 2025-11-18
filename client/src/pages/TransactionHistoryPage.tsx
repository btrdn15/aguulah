import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, Receipt, Download, Undo2 } from "lucide-react";
import type { Transaction } from "@shared/schema";
import { Link } from "wouter";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { exportTransactionsToCSV } from "@/lib/csv";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export default function TransactionHistoryPage() {
  const { data: transactions, isLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleExport = () => {
    if (transactions) {
      exportTransactionsToCSV(transactions);
    }
  };

  const undoMutation = useMutation({
    mutationFn: async (transactionId: string) => {
      return await apiRequest("DELETE", `/api/transactions/${transactionId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({
        title: "Амжилттай",
        description: "Гүйлгээ буцаагдаж, үлдэгдэл нөхөгдлөө",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Алдаа",
        description: error.message || "Гүйлгээ буцаахад алдаа гарлаа",
        variant: "destructive",
      });
    },
  });

  const canUndo = (createdAt: Date | string) => {
    const transactionDate = typeof createdAt === "string" ? new Date(createdAt) : createdAt;
    const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
    return transactionDate.getTime() > fiveMinutesAgo;
  };

  const formatMongolianDate = (date: Date | string) => {
    const d = typeof date === "string" ? new Date(date) : date;
    return format(d, "yyyy/MM/dd HH:mm");
  };

  const formatCurrency = (value: string | number) => {
    const num = typeof value === "string" ? parseFloat(value) : value;
    return `₮${num.toLocaleString()}`;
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
            <h1 className="text-2xl font-semibold text-foreground">
              Борлуулалтын Түүх
            </h1>
          </div>
          {transactions && transactions.length > 0 && (
            <Button
              variant="outline"
              onClick={handleExport}
              className="gap-2"
              data-testid="button-export-transactions"
            >
              <Download className="h-4 w-4" />
              CSV татах
            </Button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-32 w-full" />
            ))}
          </div>
        ) : transactions && transactions.length > 0 ? (
          <div className="space-y-4">
            {transactions.map((transaction) => (
              <Card
                key={transaction.id}
                className="p-6 hover-elevate"
                data-testid={`card-transaction-${transaction.id}`}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <Receipt className="h-5 w-5 text-muted-foreground" />
                      <h3
                        className="text-lg font-medium text-foreground"
                        data-testid={`text-transaction-product-${transaction.id}`}
                      >
                        {transaction.productName}
                      </h3>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Тоо ширхэг</p>
                        <p
                          className="font-medium text-foreground"
                          data-testid={`text-quantity-${transaction.id}`}
                        >
                          {transaction.quantity}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Үнэ</p>
                        <p
                          className="font-medium text-foreground"
                          data-testid={`text-price-${transaction.id}`}
                        >
                          {formatCurrency(transaction.price)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Нийт дүн</p>
                        <p
                          className="text-lg font-semibold text-foreground"
                          data-testid={`text-total-${transaction.id}`}
                        >
                          {formatCurrency(transaction.total)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Огноо</p>
                        <p
                          className="font-medium text-foreground"
                          data-testid={`text-date-${transaction.id}`}
                        >
                          {formatMongolianDate(transaction.createdAt)}
                        </p>
                      </div>
                    </div>
                  </div>
                  {canUndo(transaction.createdAt) && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => undoMutation.mutate(transaction.id)}
                      disabled={undoMutation.isPending}
                      className="gap-2 shrink-0"
                      data-testid={`button-undo-${transaction.id}`}
                    >
                      <Undo2 className="h-4 w-4" />
                      Буцаах
                    </Button>
                  )}
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <Receipt className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium text-foreground mb-2">
              Борлуулалтын түүх хоосон байна
            </h3>
            <p className="text-muted-foreground mb-6">
              Бараа зарахад энд харагдах болно
            </p>
            <Link href="/">
              <Button>Нүүр хуудас руу буцах</Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}
