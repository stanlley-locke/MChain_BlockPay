import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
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
  createdAt: string;
}

interface TransactionHistoryProps {
  showTitle?: boolean;
  limit?: number;
}

export default function TransactionHistory({ showTitle = false, limit }: TransactionHistoryProps) {
  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ["/api/transactions"],
  });

  const displayTransactions = limit ? transactions.slice(0, limit) : transactions;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const TransactionIcon = ({ type, status }: { type: string; status: string }) => {
    if (type === 'send') {
      return (
        <div className="bg-destructive/10 w-10 h-10 rounded-full flex items-center justify-center">
          <i className="fas fa-arrow-up text-destructive"></i>
        </div>
      );
    } else if (type === 'receive') {
      return (
        <div className="bg-chart-2/20 w-10 h-10 rounded-full flex items-center justify-center">
          <i className="fas fa-arrow-down text-chart-2"></i>
        </div>
      );
    } else {
      return (
        <div className="bg-chart-4/20 w-10 h-10 rounded-full flex items-center justify-center">
          <i className="fas fa-exchange-alt text-chart-4"></i>
        </div>
      );
    }
  };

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

  return (
    <Card>
      {showTitle && (
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Transaction History</CardTitle>
            <div className="flex space-x-2">
              <Button variant="outline" size="sm" data-testid="button-filter-transactions">
                <i className="fas fa-filter mr-2"></i>Filter
              </Button>
              <Button variant="outline" size="sm" data-testid="button-export-transactions">
                <i className="fas fa-download mr-2"></i>Export
              </Button>
            </div>
          </div>
        </CardHeader>
      )}
      <CardContent>
        <div className="space-y-3">
          {displayTransactions.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No transactions yet</p>
            </div>
          ) : (
            displayTransactions.map((transaction: Transaction) => (
              <div 
                key={transaction.id} 
                className="flex items-center justify-between p-3 bg-muted rounded-lg"
                data-testid={`transaction-${transaction.id}`}
              >
                <div className="flex items-center space-x-3">
                  <TransactionIcon type={transaction.type} status={transaction.status} />
                  <div>
                    <p className="font-medium text-card-foreground">
                      {transaction.description || 
                        (transaction.type === 'send' ? 
                          `Payment to ${transaction.toPhoneNumber}` : 
                          `Payment received`
                        )}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {format(new Date(transaction.createdAt), 'MMM dd, yyyy HH:mm')} • 
                      <span className="ml-1">TXN{transaction.id.slice(-8)}</span>
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-medium ${
                    transaction.type === 'send' ? 'text-destructive' : 'text-chart-2'
                  }`}>
                    {transaction.type === 'send' ? '-' : '+'}KSH {parseFloat(transaction.amount).toFixed(2)}
                  </p>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`text-xs px-2 py-1 rounded ${getStatusColor(transaction.status)}`}>
                      {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                    </span>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      data-testid={`button-view-receipt-${transaction.id}`}
                    >
                      <i className="fas fa-receipt text-muted-foreground"></i>
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
        
        {limit && transactions.length > limit && (
          <div className="text-center pt-4">
            <Button variant="link" data-testid="button-view-all-transactions">
              View All Transactions
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
