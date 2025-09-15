import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";

interface BlockchainBlock {
  id: string;
  blockNumber: number;
  hash: string;
  previousHash?: string;
  merkleRoot: string;
  timestamp: string;
  transactions: any[];
}

export default function BlockchainView() {
  const { data: blocks = [], isLoading } = useQuery({
    queryKey: ["/api/blockchain"],
  });

  const { data: validationResult } = useQuery({
    queryKey: ["/api/blockchain/validate"],
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Blockchain Ledger</CardTitle>
          <div className="flex items-center space-x-4">
            {validationResult && (
              <div className={`flex items-center space-x-2 text-sm ${
                validationResult.isValid ? 'text-chart-2' : 'text-destructive'
              }`}>
                <i className={`fas ${validationResult.isValid ? 'fa-check-circle' : 'fa-exclamation-triangle'}`}></i>
                <span>{validationResult.isValid ? 'Blockchain Valid' : 'Blockchain Invalid'}</span>
              </div>
            )}
            <Button variant="outline" size="sm" data-testid="button-validate-blockchain">
              <i className="fas fa-check mr-2"></i>Validate
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {blocks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No blocks in the blockchain yet</p>
            </div>
          ) : (
            blocks.map((block: BlockchainBlock) => (
              <div 
                key={block.id} 
                className="border border-border rounded-lg p-4"
                data-testid={`block-${block.blockNumber}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className="bg-accent w-10 h-10 rounded-full flex items-center justify-center">
                      <i className="fas fa-cube text-accent-foreground"></i>
                    </div>
                    <div>
                      <p className="font-medium text-card-foreground">
                        Block #{block.blockNumber}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(block.timestamp), 'MMM dd, yyyy HH:mm:ss')}
                      </p>
                    </div>
                  </div>
                  <span className="bg-chart-2 text-white text-xs px-2 py-1 rounded">
                    Confirmed
                  </span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Hash:</p>
                    <p className="font-mono text-xs text-card-foreground break-all">
                      {block.hash}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Previous Hash:</p>
                    <p className="font-mono text-xs text-card-foreground break-all">
                      {block.previousHash || 'Genesis Block'}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Transactions:</p>
                    <p className="text-card-foreground">
                      {block.transactions.length} transaction{block.transactions.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Merkle Root:</p>
                    <p className="font-mono text-xs text-card-foreground break-all">
                      {block.merkleRoot}
                    </p>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}
