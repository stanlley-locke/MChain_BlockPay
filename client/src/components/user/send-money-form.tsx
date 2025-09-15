import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";

export default function SendMoneyForm() {
  const [formData, setFormData] = useState({
    toPhoneNumber: "",
    amount: "",
    description: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sendMoneyMutation = useMutation({
    mutationFn: async (data: typeof formData) => {
      const response = await apiRequest("POST", "/api/transactions/send", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Money Sent Successfully",
        description: "Transaction has been processed and added to blockchain",
      });
      setFormData({ toPhoneNumber: "", amount: "", description: "" });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/user/profile"] });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Transaction Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.toPhoneNumber || !formData.amount) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const amount = parseFloat(formData.amount);
    if (amount <= 0) {
      toast({
        title: "Validation Error",
        description: "Amount must be greater than 0",
        variant: "destructive",
      });
      return;
    }

    sendMoneyMutation.mutate(formData);
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const amount = parseFloat(formData.amount || '0');
  const fee = amount * 0.01; // 1% fee
  const total = amount + fee;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Send Money</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="recipient">Recipient Phone Number</Label>
            <div className="relative">
              <Input
                id="recipient"
                type="tel"
                placeholder="Enter phone number"
                className="pl-10"
                value={formData.toPhoneNumber}
                onChange={(e) => handleInputChange("toPhoneNumber", e.target.value)}
                data-testid="input-recipient-phone"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <i className="fas fa-user text-muted-foreground"></i>
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="amount">Amount</Label>
            <div className="relative">
              <Input
                id="amount"
                type="number"
                step="0.01"
                placeholder="0.00"
                className="pl-12"
                value={formData.amount}
                onChange={(e) => handleInputChange("amount", e.target.value)}
                data-testid="input-amount"
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="text-muted-foreground text-sm">KSH</span>
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="message">Message (Optional)</Label>
            <Textarea
              id="message"
              placeholder="Add a message..."
              rows={3}
              value={formData.description}
              onChange={(e) => handleInputChange("description", e.target.value)}
              data-testid="textarea-message"
            />
          </div>

          <div className="bg-muted rounded-lg p-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Amount:</span>
              <span className="text-card-foreground" data-testid="text-send-amount">
                KSH {amount.toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between text-sm mb-2">
              <span className="text-muted-foreground">Transaction Fee:</span>
              <span className="text-card-foreground" data-testid="text-transaction-fee">
                KSH {fee.toFixed(2)}
              </span>
            </div>
            <div className="border-t border-border pt-2">
              <div className="flex justify-between font-medium">
                <span className="text-card-foreground">Total:</span>
                <span className="text-card-foreground" data-testid="text-total-amount">
                  KSH {total.toFixed(2)}
                </span>
              </div>
            </div>
          </div>

          <Button 
            type="submit" 
            className="w-full" 
            disabled={sendMoneyMutation.isPending}
            data-testid="button-send-money"
          >
            {sendMoneyMutation.isPending ? "Sending..." : "Send Money"}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
