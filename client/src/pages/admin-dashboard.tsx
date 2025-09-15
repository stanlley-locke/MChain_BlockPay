import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import AdminHeader from "@/components/admin/admin-header";
import AdminOverview from "@/components/admin/admin-overview";
import UserManagement from "@/components/admin/user-management";
import TransactionMonitoring from "@/components/admin/transaction-monitoring";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminDashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && (!user || !user.isAdmin)) {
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
  }, [user, isLoading, toast]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <AdminHeader />
      
      <div className="max-w-7xl mx-auto px-4 py-6">
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-5">
            <TabsTrigger value="overview" className="text-xs lg:text-sm" data-testid="tab-admin-overview">
              <i className="fas fa-chart-line mr-2"></i>Overview
            </TabsTrigger>
            <TabsTrigger value="users" className="text-xs lg:text-sm" data-testid="tab-user-management">
              <i className="fas fa-users mr-2"></i>Users
            </TabsTrigger>
            <TabsTrigger value="transactions" className="text-xs lg:text-sm" data-testid="tab-transaction-monitoring">
              <i className="fas fa-exchange-alt mr-2"></i>Transactions
            </TabsTrigger>
            <TabsTrigger value="blockchain" className="text-xs lg:text-sm" data-testid="tab-blockchain-monitor">
              <i className="fas fa-link mr-2"></i>Blockchain
            </TabsTrigger>
            <TabsTrigger value="settings" className="text-xs lg:text-sm" data-testid="tab-system-settings">
              <i className="fas fa-cog mr-2"></i>Settings
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview">
            <AdminOverview />
          </TabsContent>

          <TabsContent value="users">
            <UserManagement />
          </TabsContent>

          <TabsContent value="transactions">
            <TransactionMonitoring />
          </TabsContent>

          <TabsContent value="blockchain">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold text-card-foreground mb-4">Blockchain Monitor</h3>
              <p className="text-muted-foreground">Blockchain monitoring features coming soon...</p>
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-semibold text-card-foreground mb-4">System Settings</h3>
              <p className="text-muted-foreground">System settings panel coming soon...</p>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
