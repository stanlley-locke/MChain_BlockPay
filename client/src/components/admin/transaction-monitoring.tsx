import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { format } from "date-fns";

interface Transaction {
  id: string;
  fromUserId: string;
  toUserId?: string;
  toPhoneNumber?: string;
  amount: string;
  fee: string;
  description?: string;
  type: string;
  status: string;
  blockchainHash?: string;
  createdAt: string;
  updatedAt: string;
}

export default function TransactionMonitoring() {
  const [statusFilter, setStatusFilter] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["/api/admin/transactions"],
  });

  const { data: pendingTransactions = [] } = useQuery({
    queryKey: ["/api/admin/pending-transactions"],
  });

  const approveTransactionMutation = useMutation({
    mutationFn: async (transactionId: string) => {
      const response = await apiRequest("PUT", `/api/admin/transactions/${transactionId}/approve`);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Transaction Approved",
        description: "Transaction has been approved successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/pending-transactions"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Admin access required. Redirecting...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/logout";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const filteredTransactions = transactions.filter((transaction: Transaction) => {
    if (statusFilter === "all") return true;
    return transaction.status === statusFilter;
  });

  const todayTransactions = transactions.filter((tx: Transaction) => {
    const today = new Date().toDateString();
    return new Date(tx.createdAt).toDateString() === today;
  });

  const todayVolume = todayTransactions.reduce((sum: number, tx: Transaction) => 
    sum + parseFloat(tx.amount || 0), 0
  );

  const failedTransactions = transactions.filter((tx: Transaction) => tx.status === 'failed');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-chart-2 text-white';
      case 'pending':
        return 'bg-chart-4 text-white';
      case 'failed':
        return 'bg-destructive text-destructive-foreground';
      default:
        return 'bg-muted text-muted-foreground';
    }
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'send':
        return <i className="fas fa-arrow-up text-destructive"></i>;
      case 'receive':
        return <i className="fas fa-arrow-down text-chart-2"></i>;
      default:
        return <i className="fas fa-exchange-alt text-chart-4"></i>;
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Transaction Monitoring</CardTitle>
            <div className="flex space-x-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-48" data-testid="select-transaction-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Transactions</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => {
                  queryClient.invalidateQueries({ queryKey: ["/api/admin/transactions"] });
                  queryClient.invalidateQueries({ queryKey: ["/api/admin/pending-transactions"] });
                }}
                data-testid="button-refresh-transactions"
              >
                <i className="fas fa-sync"></i>
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <Card>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm">Pending Approval</p>
                <p className="text-2xl font-bold text-card-foreground" data-testid="text-pending-transactions">
                  {pendingTransactions.length}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm">Today's Volume</p>
                <p className="text-2xl font-bold text-card-foreground" data-testid="text-today-volume">
                  KSH {todayVolume.toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4">
                <p className="text-muted-foreground text-sm">Failed Transactions</p>
                <p className="text-2xl font-bold text-destructive" data-testid="text-failed-transactions">
                  {failedTransactions.length}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Transactions Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">Transaction ID</th>
                  <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">Type</th>
                  <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">From/To</th>
                  <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">Amount</th>
                  <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">Status</th>
                  <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">Time</th>
                  <th className="text-left py-3 px-4 text-muted-foreground text-sm font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="text-center py-8 text-muted-foreground">
                      No transactions found
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((transaction: Transaction) => (
                    <tr 
                      key={transaction.id} 
                      className="border-b border-border hover:bg-muted/50"
                      data-testid={`transaction-row-${transaction.id}`}
                    >
                      <td className="py-3 px-4 font-mono text-sm">
                        TXN{transaction.id.slice(-8)}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 rounded-full flex items-center justify-center bg-muted">
                            {getTransactionIcon(transaction.type)}
                          </div>
                          <span className="capitalize text-sm">{transaction.type}</span>
                        </div>
                      </td>
                      <td className="py-3 px-4 text-card-foreground text-sm">
                        {transaction.toPhoneNumber || transaction.toUserId || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-card-foreground font-medium">
                        KSH {parseFloat(transaction.amount).toFixed(2)}
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-xs px-2 py-1 rounded ${getStatusColor(transaction.status)}`}>
                          {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-muted-foreground text-sm">
                        {format(new Date(transaction.createdAt), 'HH:mm:ss')}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex space-x-2">
                          {transaction.status === 'pending' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => approveTransactionMutation.mutate(transaction.id)}
                              disabled={approveTransactionMutation.isPending}
                              data-testid={`button-approve-${transaction.id}`}
                            >
                              <i className="fas fa-check text-chart-2"></i>
                            </Button>
                          )}
                          <Button 
                            size="sm" 
                            variant="ghost"
                            data-testid={`button-view-details-${transaction.id}`}
                          >
                            <i className="fas fa-eye text-primary"></i>
                          </Button>
                          {transaction.blockchainHash && (
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              title="View on Blockchain"
                              data-testid={`button-blockchain-${transaction.id}`}
                            >
                              <i className="fas fa-link text-accent-foreground"></i>
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
