import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface User {
  balance: string;
}

interface WalletBalanceProps {
  user: User;
}

export default function WalletBalance({ user }: WalletBalanceProps) {
  const balance = parseFloat(user.balance || '0');

  return (
    <Card className="bg-gradient-to-r from-primary to-secondary rounded-xl p-6 text-white border-0">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-primary-foreground/80 text-sm">Wallet Balance</p>
          <p className="text-3xl font-bold" data-testid="text-wallet-balance">
            KSH {balance.toLocaleString('en-KE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
          <p className="text-primary-foreground/80 text-sm mt-1">Available Balance</p>
        </div>
        <div className="bg-white/20 rounded-full p-3">
          <i className="fas fa-wallet text-2xl"></i>
        </div>
      </div>
      <div className="flex space-x-4 mt-6">
        <Button 
          variant="secondary" 
          className="bg-white/20 hover:bg-white/30 text-white border-0"
          data-testid="button-add-money"
        >
          <i className="fas fa-plus mr-2"></i>Add Money
        </Button>
        <Button 
          variant="secondary" 
          className="bg-white/20 hover:bg-white/30 text-white border-0"
          data-testid="button-withdraw"
        >
          <i className="fas fa-minus mr-2"></i>Withdraw
        </Button>
      </div>
    </Card>
  );
}
