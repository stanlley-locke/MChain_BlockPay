import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useMutation } from "@tanstack/react-query";
import blockpayLogo from "@/assets/blockpay-logo.png";

export default function Landing() {
  const [formData, setFormData] = useState({
    blockpayNumber: "",
    pin: "",
    firstName: "",
    lastName: "",
    email: "",
    confirmPin: "",
  });
  const [activeTab, setActiveTab] = useState("login");
  const { toast } = useToast();

  const loginMutation = useMutation({
    mutationFn: async (data: { blockpayNumber: string; pin: string }) => {
      const response = await apiRequest("POST", "/api/auth/login", data);
      return response.json();
    },
    onSuccess: () => {
      window.location.href = "/";
    },
    onError: (error: Error) => {
      toast({
        title: "Login Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const registerMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest("POST", "/api/auth/register", data);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Registration Successful",
        description: `Your BlockPay number is ${data.blockpayNumber}`,
      });
      setActiveTab("login");
      setFormData(prev => ({ ...prev, blockpayNumber: data.blockpayNumber }));
    },
    onError: (error: Error) => {
      toast({
        title: "Registration Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.blockpayNumber || !formData.pin) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    loginMutation.mutate({
      blockpayNumber: formData.blockpayNumber,
      pin: formData.pin,
    });
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.firstName || !formData.lastName || !formData.email || !formData.pin || !formData.confirmPin) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }
    if (formData.pin !== formData.confirmPin) {
      toast({
        title: "Validation Error",
        description: "PINs do not match",
        variant: "destructive",
      });
      return;
    }
    registerMutation.mutate({
      firstName: formData.firstName,
      lastName: formData.lastName,
      email: formData.email,
      pin: formData.pin,
      confirmPin: formData.confirmPin,
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary to-secondary flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="w-16 h-16 mx-auto mb-4">
            <img src={blockpayLogo} alt="BlockPay Logo" className="w-full h-full object-contain" />
          </div>
          <CardTitle className="text-3xl font-bold">BlockPay</CardTitle>
          <CardDescription>Blockchain Payment System</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login" data-testid="tab-login">User Login</TabsTrigger>
              <TabsTrigger value="register" data-testid="tab-register">Register</TabsTrigger>
            </TabsList>
            
            <TabsContent value="login">
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <Label htmlFor="blockpayNumber">BlockPay Number</Label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-muted-foreground text-sm">+254</span>
                    </div>
                    <Input
                      id="blockpayNumber"
                      type="tel"
                      placeholder="712345678"
                      className="pl-12"
                      value={formData.blockpayNumber}
                      onChange={(e) => handleInputChange("blockpayNumber", e.target.value)}
                      data-testid="input-blockpay-number"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="pin">PIN</Label>
                  <Input
                    id="pin"
                    type="password"
                    placeholder="Enter your PIN"
                    maxLength={4}
                    value={formData.pin}
                    onChange={(e) => handleInputChange("pin", e.target.value)}
                    data-testid="input-pin"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={loginMutation.isPending}
                  data-testid="button-login"
                >
                  {loginMutation.isPending ? "Signing In..." : "Sign In"}
                </Button>
              </form>
            </TabsContent>
            
            <TabsContent value="register">
              <form onSubmit={handleRegister} className="space-y-4">
                <div>
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="John"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    data-testid="input-first-name"
                  />
                </div>
                <div>
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Doe"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    data-testid="input-last-name"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <Label htmlFor="registerPin">Create PIN</Label>
                  <Input
                    id="registerPin"
                    type="password"
                    placeholder="4-digit PIN"
                    maxLength={4}
                    value={formData.pin}
                    onChange={(e) => handleInputChange("pin", e.target.value)}
                    data-testid="input-register-pin"
                  />
                </div>
                <div>
                  <Label htmlFor="confirmPin">Confirm PIN</Label>
                  <Input
                    id="confirmPin"
                    type="password"
                    placeholder="Confirm PIN"
                    maxLength={4}
                    value={formData.confirmPin}
                    onChange={(e) => handleInputChange("confirmPin", e.target.value)}
                    data-testid="input-confirm-pin"
                  />
                </div>
                <Button 
                  type="submit" 
                  className="w-full" 
                  disabled={registerMutation.isPending}
                  data-testid="button-register"
                >
                  {registerMutation.isPending ? "Creating Account..." : "Create Account"}
                </Button>
              </form>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
