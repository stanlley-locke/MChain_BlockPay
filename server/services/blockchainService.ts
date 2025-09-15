import crypto from 'crypto';
import { storage } from '../storage';
import { type Transaction } from '@shared/schema';

export interface BlockData {
  blockNumber: number;
  transactions: Transaction[];
  timestamp: Date;
  previousHash: string;
}

export class BlockchainService {
  static async calculateHash(block: BlockData): Promise<string> {
    const blockString = JSON.stringify({
      blockNumber: block.blockNumber,
      transactions: block.transactions,
      timestamp: block.timestamp.getTime(),
      previousHash: block.previousHash,
    });
    
    return crypto.createHash('sha256').update(blockString).digest('hex');
  }

  static async calculateMerkleRoot(transactions: Transaction[]): Promise<string> {
    if (transactions.length === 0) {
      return crypto.createHash('sha256').update('empty').digest('hex');
    }

    let hashes = transactions.map(tx => 
      crypto.createHash('sha256').update(JSON.stringify(tx)).digest('hex')
    );

    while (hashes.length > 1) {
      const newHashes: string[] = [];
      for (let i = 0; i < hashes.length; i += 2) {
        const left = hashes[i];
        const right = hashes[i + 1] || left;
        const combined = crypto.createHash('sha256').update(left + right).digest('hex');
        newHashes.push(combined);
      }
      hashes = newHashes;
    }

    return hashes[0];
  }

  static async addTransactionToBlockchain(transaction: Transaction): Promise<string> {
    try {
      // Get the latest block to determine the next block number and previous hash
      const latestBlock = await storage.getLatestBlock();
      const blockNumber = latestBlock ? latestBlock.blockNumber + 1 : 1;
      const previousHash = latestBlock ? latestBlock.hash : '0';

      // Create new block with the transaction
      const blockData: BlockData = {
        blockNumber,
        transactions: [transaction],
        timestamp: new Date(),
        previousHash,
      };

      // Calculate hashes
      const hash = await this.calculateHash(blockData);
      const merkleRoot = await this.calculateMerkleRoot([transaction]);

      // Add block to blockchain
      const newBlock = await storage.addBlock({
        blockNumber,
        hash,
        previousHash,
        merkleRoot,
        transactions: [transaction],
      });

      return hash;
    } catch (error) {
      console.error('Error adding transaction to blockchain:', error);
      throw new Error('Failed to add transaction to blockchain');
    }
  }

  static async validateBlockchain(): Promise<boolean> {
    try {
      const blocks = await storage.getBlocks();
      
      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i];
        
        // Validate hash
        const blockData: BlockData = {
          blockNumber: block.blockNumber,
          transactions: block.transactions as Transaction[],
          timestamp: block.timestamp!,
          previousHash: block.previousHash || '0',
        };
        
        const calculatedHash = await this.calculateHash(blockData);
        if (calculatedHash !== block.hash) {
          return false;
        }

        // Validate merkle root
        const calculatedMerkleRoot = await this.calculateMerkleRoot(block.transactions as Transaction[]);
        if (calculatedMerkleRoot !== block.merkleRoot) {
          return false;
        }

        // Validate previous hash link (except for genesis block)
        if (i < blocks.length - 1) {
          const nextBlock = blocks[i + 1];
          if (nextBlock.previousHash !== block.hash) {
            return false;
          }
        }
      }

      return true;
    } catch (error) {
      console.error('Error validating blockchain:', error);
      return false;
    }
  }
}
