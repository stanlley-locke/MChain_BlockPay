import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { PhoneNumberService } from "./services/phoneNumberService";
import { BlockchainService } from "./services/blockchainService";
import { insertUserSchema, insertContactSchema, insertTransactionSchema, insertMessageSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User registration endpoint
  app.post('/api/auth/register', async (req, res) => {
    try {
      const registerSchema = z.object({
        firstName: z.string().min(1),
        lastName: z.string().min(1),
        email: z.string().email(),
        pin: z.string().min(4).max(4),
        confirmPin: z.string().min(4).max(4),
      });

      const { pin, confirmPin, firstName, lastName, email } = registerSchema.parse(req.body);

      if (pin !== confirmPin) {
        return res.status(400).json({ message: "PINs do not match" });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email || '');
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Generate unique BlockPay number
      let blockpayNumber: string;
      let isUnique = false;
      let attempts = 0;
      
      do {
        blockpayNumber = PhoneNumberService.generateBlockPayNumber();
        const existingByNumber = await storage.getUserByBlockpayNumber(blockpayNumber);
        isUnique = !existingByNumber;
        attempts++;
        
        if (attempts > 100) {
          throw new Error('Failed to generate unique BlockPay number');
        }
      } while (!isUnique);

      // Create user
      const newUser = await storage.upsertUser({
        firstName,
        lastName,
        email,
        blockpayNumber,
        pin,
        balance: '0.00',
        isAdmin: false,
        isActive: true,
      });

      res.status(201).json({
        message: 'User registered successfully',
        blockpayNumber: newUser.blockpayNumber,
      });
    } catch (error: any) {
      console.error('Registration error:', error);
      res.status(400).json({ message: error.message || 'Registration failed' });
    }
  });

  // User login endpoint
  app.post('/api/auth/login', async (req, res) => {
    try {
      const { blockpayNumber, pin } = req.body;

      if (!blockpayNumber || !pin) {
        return res.status(400).json({ message: 'BlockPay number and PIN are required' });
      }

      const user = await storage.getUserByBlockpayNumber(blockpayNumber);
      if (!user || user.pin !== pin) {
        return res.status(401).json({ message: 'Invalid credentials' });
      }

      if (!user.isActive) {
        return res.status(401).json({ message: 'Account is suspended' });
      }

      res.json({
        user: {
          id: user.id,
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          blockpayNumber: user.blockpayNumber,
          balance: user.balance,
          isAdmin: user.isAdmin,
        }
      });
    } catch (error) {
      console.error('Login error:', error);
      res.status(500).json({ message: 'Login failed' });
    }
  });

  // User profile endpoint
  app.get('/api/user/profile', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: 'User not found' });
      }

      res.json({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        blockpayNumber: user.blockpayNumber,
        balance: user.balance,
        isAdmin: user.isAdmin,
      });
    } catch (error) {
      console.error('Error fetching profile:', error);
      res.status(500).json({ message: 'Failed to fetch profile' });
    }
  });

  // Contacts endpoints
  app.get('/api/contacts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contacts = await storage.getContacts(userId);
      res.json(contacts);
    } catch (error) {
      console.error('Error fetching contacts:', error);
      res.status(500).json({ message: 'Failed to fetch contacts' });
    }
  });

  app.post('/api/contacts', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const contactData = insertContactSchema.parse({
        ...req.body,
        userId,
      });

      // Normalize phone number
      contactData.phoneNumber = PhoneNumberService.normalizePhoneNumber(contactData.phoneNumber);

      const contact = await storage.addContact(contactData);
      res.status(201).json(contact);
    } catch (error: any) {
      console.error('Error adding contact:', error);
      res.status(400).json({ message: error.message || 'Failed to add contact' });
    }
  });

  app.put('/api/contacts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (updates.phoneNumber) {
        updates.phoneNumber = PhoneNumberService.normalizePhoneNumber(updates.phoneNumber);
      }

      const contact = await storage.updateContact(id, updates);
      res.json(contact);
    } catch (error) {
      console.error('Error updating contact:', error);
      res.status(500).json({ message: 'Failed to update contact' });
    }
  });

  app.delete('/api/contacts/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      await storage.deleteContact(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting contact:', error);
      res.status(500).json({ message: 'Failed to delete contact' });
    }
  });

  // Transaction endpoints
  app.get('/api/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getTransactionsByUser(userId);
      res.json(transactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      res.status(500).json({ message: 'Failed to fetch transactions' });
    }
  });

  app.post('/api/transactions/send', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { toPhoneNumber, amount, description } = req.body;

      if (!toPhoneNumber || !amount || amount <= 0) {
        return res.status(400).json({ message: 'Invalid transaction data' });
      }

      // Get sender
      const sender = await storage.getUser(userId);
      if (!sender) {
        return res.status(404).json({ message: 'Sender not found' });
      }

      // Check balance
      const senderBalance = parseFloat(sender.balance || '0');
      const transactionAmount = parseFloat(amount);
      const fee = transactionAmount * 0.01; // 1% fee
      const totalAmount = transactionAmount + fee;

      if (senderBalance < totalAmount) {
        return res.status(400).json({ message: 'Insufficient balance' });
      }

      // Find recipient
      const normalizedPhone = PhoneNumberService.normalizePhoneNumber(toPhoneNumber);
      const recipient = await storage.getUserByBlockpayNumber(normalizedPhone);

      // Create transaction
      const transactionData = insertTransactionSchema.parse({
        fromUserId: userId,
        toUserId: recipient?.id,
        toPhoneNumber: normalizedPhone,
        amount: transactionAmount.toString(),
        fee: fee.toString(),
        description,
        type: 'send',
        status: 'pending',
      });

      const transaction = await storage.createTransaction(transactionData);

      // Update balances
      await storage.updateUserBalance(userId, (senderBalance - totalAmount).toString());
      if (recipient) {
        const recipientBalance = parseFloat(recipient.balance || '0');
        await storage.updateUserBalance(recipient.id, (recipientBalance + transactionAmount).toString());
      }

      // Add to blockchain
      const blockchainHash = await BlockchainService.addTransactionToBlockchain(transaction);
      await storage.updateTransactionStatus(transaction.id, 'completed', blockchainHash);

      res.status(201).json({ transaction, blockchainHash });
    } catch (error: any) {
      console.error('Error sending money:', error);
      res.status(400).json({ message: error.message || 'Failed to send money' });
    }
  });

  // Messages endpoints
  app.get('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const conversations = await storage.getConversations(userId);
      res.json(conversations);
    } catch (error) {
      console.error('Error fetching messages:', error);
      res.status(500).json({ message: 'Failed to fetch messages' });
    }
  });

  app.post('/api/messages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const messageData = insertMessageSchema.parse({
        ...req.body,
        fromUserId: userId,
      });

      const message = await storage.sendMessage(messageData);
      res.status(201).json(message);
    } catch (error: any) {
      console.error('Error sending message:', error);
      res.status(400).json({ message: error.message || 'Failed to send message' });
    }
  });

  // Blockchain endpoints
  app.get('/api/blockchain', isAuthenticated, async (req, res) => {
    try {
      const blocks = await storage.getBlocks();
      res.json(blocks);
    } catch (error) {
      console.error('Error fetching blockchain:', error);
      res.status(500).json({ message: 'Failed to fetch blockchain' });
    }
  });

  app.get('/api/blockchain/validate', isAuthenticated, async (req, res) => {
    try {
      const isValid = await BlockchainService.validateBlockchain();
      res.json({ isValid });
    } catch (error) {
      console.error('Error validating blockchain:', error);
      res.status(500).json({ message: 'Failed to validate blockchain' });
    }
  });

  // Admin endpoints
  app.get('/api/admin/users', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error('Error fetching users:', error);
      res.status(500).json({ message: 'Failed to fetch users' });
    }
  });

  app.get('/api/admin/transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const transactions = await storage.getAllTransactions();
      res.json(transactions);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      res.status(500).json({ message: 'Failed to fetch transactions' });
    }
  });

  app.get('/api/admin/pending-transactions', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const pendingTransactions = await storage.getPendingTransactions();
      res.json(pendingTransactions);
    } catch (error) {
      console.error('Error fetching pending transactions:', error);
      res.status(500).json({ message: 'Failed to fetch pending transactions' });
    }
  });

  app.put('/api/admin/transactions/:id/approve', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const { id } = req.params;
      const transaction = await storage.updateTransactionStatus(id, 'completed');
      res.json(transaction);
    } catch (error) {
      console.error('Error approving transaction:', error);
      res.status(500).json({ message: 'Failed to approve transaction' });
    }
  });

  app.put('/api/admin/users/:id/status', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user?.isAdmin) {
        return res.status(403).json({ message: 'Admin access required' });
      }

      const { id } = req.params;
      const { isActive } = req.body;
      
      const updatedUser = await storage.updateUserStatus(id, isActive);
      res.json(updatedUser);
    } catch (error) {
      console.error('Error updating user status:', error);
      res.status(500).json({ message: 'Failed to update user status' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
