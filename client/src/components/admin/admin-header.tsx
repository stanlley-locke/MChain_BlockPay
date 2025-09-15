export default function AdminHeader() {
  return (
    <header className="bg-card border-b border-border px-4 py-3">
      <div className="flex items-center justify-between max-w-7xl mx-auto">
        <div className="flex items-center space-x-4">
          <div className="bg-destructive w-10 h-10 rounded-full flex items-center justify-center">
            <i className="fas fa-shield-alt text-destructive-foreground"></i>
          </div>
          <div>
            <h1 className="text-xl font-bold text-card-foreground">BlockPay Admin</h1>
            <p className="text-sm text-muted-foreground">System Administration</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-4">
          <button className="p-2 rounded-full hover:bg-accent transition-colors" data-testid="button-admin-notifications">
            <i className="fas fa-bell text-muted-foreground"></i>
          </button>
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-destructive rounded-full flex items-center justify-center">
              <span className="text-destructive-foreground text-sm font-medium">AD</span>
            </div>
            <span className="text-sm font-medium text-card-foreground">Admin</span>
          </div>
          <button 
            className="p-2 rounded-full hover:bg-accent transition-colors"
            onClick={() => window.location.href = "/api/logout"}
            data-testid="button-admin-logout"
          >
            <i className="fas fa-sign-out-alt text-muted-foreground"></i>
          </button>
        </div>
      </div>
    </header>
  );
}
