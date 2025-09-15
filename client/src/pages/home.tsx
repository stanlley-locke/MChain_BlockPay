import { useAuth } from "@/hooks/useAuth";
import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import DashboardTabs from "@/components/user/dashboard-tabs";
import { useQuery } from "@tanstack/react-query";
import blockpayLogo from "@/assets/blockpay-logo.png";

export default function Home() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  const { data: profile } = useQuery({
    queryKey: ["/api/user/profile"],
    enabled: !!user,
  });

  useEffect(() => {
    if (!isLoading && !user) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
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
      {/* Header */}
      <header className="bg-card border-b border-border px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10">
              <img src={blockpayLogo} alt="BlockPay Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-card-foreground">BlockPay</h1>
              <p className="text-sm text-muted-foreground" data-testid="text-blockpay-number">
                {profile?.blockpayNumber || (user as any)?.blockpayNumber}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            <button className="p-2 rounded-full hover:bg-accent transition-colors relative" data-testid="button-notifications">
              <i className="fas fa-bell text-muted-foreground"></i>
              <span className="absolute -top-1 -right-1 bg-destructive text-destructive-foreground text-xs rounded-full h-5 w-5 flex items-center justify-center">
                3
              </span>
            </button>
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                <span className="text-primary-foreground text-sm font-medium">
                  {(user as any)?.firstName?.[0]}{(user as any)?.lastName?.[0]}
                </span>
              </div>
              <span className="text-sm font-medium text-card-foreground" data-testid="text-user-name">
                {(user as any)?.firstName} {(user as any)?.lastName}
              </span>
            </div>
            <button 
              className="p-2 rounded-full hover:bg-accent transition-colors"
              onClick={() => window.location.href = "/api/logout"}
              data-testid="button-logout"
            >
              <i className="fas fa-sign-out-alt text-muted-foreground"></i>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <DashboardTabs user={profile || user} />
      </div>
    </div>
  );
}
