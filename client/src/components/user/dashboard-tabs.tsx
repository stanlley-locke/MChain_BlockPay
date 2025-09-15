import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import WalletBalance from "./wallet-balance";
import SendMoneyForm from "./send-money-form";
import ContactsManager from "./contacts-manager";
import TransactionHistory from "./transaction-history";
import BlockchainView from "./blockchain-view";

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  blockpayNumber: string;
  balance: string;
}

interface DashboardTabsProps {
  user: User;
}

export default function DashboardTabs({ user }: DashboardTabsProps) {
  const [activeTab, setActiveTab] = useState("dashboard");

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
      <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 overflow-x-auto">
        <TabsTrigger value="dashboard" className="text-xs lg:text-sm whitespace-nowrap" data-testid="tab-dashboard">
          <i className="fas fa-home mr-2"></i>Dashboard
        </TabsTrigger>
        <TabsTrigger value="send" className="text-xs lg:text-sm whitespace-nowrap" data-testid="tab-send-money">
          <i className="fas fa-paper-plane mr-2"></i>Send Money
        </TabsTrigger>
        <TabsTrigger value="contacts" className="text-xs lg:text-sm whitespace-nowrap" data-testid="tab-contacts">
          <i className="fas fa-address-book mr-2"></i>Contacts
        </TabsTrigger>
        <TabsTrigger value="messages" className="text-xs lg:text-sm whitespace-nowrap" data-testid="tab-messages">
          <i className="fas fa-comments mr-2"></i>Messages
        </TabsTrigger>
        <TabsTrigger value="history" className="text-xs lg:text-sm whitespace-nowrap" data-testid="tab-history">
          <i className="fas fa-history mr-2"></i>History
        </TabsTrigger>
        <TabsTrigger value="blockchain" className="text-xs lg:text-sm whitespace-nowrap" data-testid="tab-blockchain">
          <i className="fas fa-link mr-2"></i>Blockchain
        </TabsTrigger>
      </TabsList>

      <TabsContent value="dashboard" className="space-y-6">
        <WalletBalance user={user} />
        
        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow"
            onClick={() => setActiveTab("send")}
            data-testid="button-quick-send"
          >
            <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-paper-plane text-primary"></i>
            </div>
            <p className="text-sm font-medium text-card-foreground">Send Money</p>
          </button>
          <button className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow" data-testid="button-request-money">
            <div className="bg-secondary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-hand-holding-usd text-secondary"></i>
            </div>
            <p className="text-sm font-medium text-card-foreground">Request Money</p>
          </button>
          <button className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow" data-testid="button-pay-bills">
            <div className="bg-accent w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-file-invoice text-accent-foreground"></i>
            </div>
            <p className="text-sm font-medium text-card-foreground">Pay Bills</p>
          </button>
          <button className="bg-card border border-border rounded-lg p-4 hover:shadow-md transition-shadow" data-testid="button-buy-airtime">
            <div className="bg-chart-1/20 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
              <i className="fas fa-mobile-alt text-chart-1"></i>
            </div>
            <p className="text-sm font-medium text-card-foreground">Buy Airtime</p>
          </button>
        </div>

        <TransactionHistory showTitle={true} limit={5} />
      </TabsContent>

      <TabsContent value="send">
        <SendMoneyForm />
      </TabsContent>

      <TabsContent value="contacts">
        <ContactsManager />
      </TabsContent>

      <TabsContent value="messages">
        <div className="bg-card rounded-lg border border-border p-6">
          <h3 className="text-lg font-semibold text-card-foreground mb-4">Messages</h3>
          <p className="text-muted-foreground">Messaging feature coming soon...</p>
        </div>
      </TabsContent>

      <TabsContent value="history">
        <TransactionHistory showTitle={true} />
      </TabsContent>

      <TabsContent value="blockchain">
        <BlockchainView />
      </TabsContent>
    </Tabs>
  );
}
