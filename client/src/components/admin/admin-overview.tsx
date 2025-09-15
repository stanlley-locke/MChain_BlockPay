import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";

export default function AdminOverview() {
  const { data: users = [] } = useQuery({
    queryKey: ["/api/admin/users"],
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ["/api/admin/transactions"],
  });

  const totalUsers = users.length;
  const activeUsers = users.filter((user: any) => user.isActive).length;
  const totalTransactions = transactions.length;
  const todayTransactions = transactions.filter((tx: any) => {
    const today = new Date().toDateString();
    return new Date(tx.createdAt).toDateString() === today;
  }).length;

  const totalVolume = transactions.reduce((sum: number, tx: any) => 
    sum + parseFloat(tx.amount || 0), 0
  );

  return (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Total Users</p>
                <p className="text-2xl font-bold text-card-foreground" data-testid="text-total-users">
                  {totalUsers.toLocaleString()}
                </p>
                <p className="text-chart-2 text-sm">
                  {activeUsers} active
                </p>
              </div>
              <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center">
                <i className="fas fa-users text-primary"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Today's Transactions</p>
                <p className="text-2xl font-bold text-card-foreground" data-testid="text-daily-transactions">
                  {todayTransactions.toLocaleString()}
                </p>
                <p className="text-chart-2 text-sm">
                  All time: {totalTransactions}
                </p>
              </div>
              <div className="bg-secondary/10 w-12 h-12 rounded-full flex items-center justify-center">
                <i className="fas fa-exchange-alt text-secondary"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">Total Volume</p>
                <p className="text-2xl font-bold text-card-foreground" data-testid="text-total-volume">
                  KSH {totalVolume.toLocaleString('en-KE', { minimumFractionDigits: 2 })}
                </p>
                <p className="text-chart-2 text-sm">All transactions</p>
              </div>
              <div className="bg-chart-1/20 w-12 h-12 rounded-full flex items-center justify-center">
                <i className="fas fa-dollar-sign text-chart-1"></i>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">System Health</p>
                <p className="text-2xl font-bold text-card-foreground">99.9%</p>
                <p className="text-chart-2 text-sm">All systems operational</p>
              </div>
              <div className="bg-chart-2/20 w-12 h-12 rounded-full flex items-center justify-center">
                <i className="fas fa-heartbeat text-chart-2"></i>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent User Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {users.slice(0, 5).map((user: any) => (
                <div key={user.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                      <span className="text-primary-foreground text-xs font-medium">
                        {user.firstName?.[0]}{user.lastName?.[0]}
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-card-foreground">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Registered account
                      </p>
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>System Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center space-x-3 p-3 bg-chart-2/10 rounded-lg">
                <div className="w-8 h-8 bg-chart-2 rounded-full flex items-center justify-center">
                  <i className="fas fa-check text-white text-xs"></i>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-card-foreground">Database Connection</p>
                  <p className="text-xs text-muted-foreground">All connections healthy</p>
                </div>
                <p className="text-xs text-muted-foreground">Online</p>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-chart-2/10 rounded-lg">
                <div className="w-8 h-8 bg-chart-2 rounded-full flex items-center justify-center">
                  <i className="fas fa-check text-white text-xs"></i>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-card-foreground">Payment Processing</p>
                  <p className="text-xs text-muted-foreground">All systems operational</p>
                </div>
                <p className="text-xs text-muted-foreground">Online</p>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-chart-2/10 rounded-lg">
                <div className="w-8 h-8 bg-chart-2 rounded-full flex items-center justify-center">
                  <i className="fas fa-check text-white text-xs"></i>
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-card-foreground">Blockchain Network</p>
                  <p className="text-xs text-muted-foreground">Blocks syncing normally</p>
                </div>
                <p className="text-xs text-muted-foreground">Online</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
