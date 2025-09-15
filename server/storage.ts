import {
  users,
  contacts,
  transactions,
  messages,
  blockchainBlocks,
  type User,
  type UpsertUser,
  type Contact,
  type InsertContact,
  type Transaction,
  type InsertTransaction,
  type Message,
  type InsertMessage,
  type BlockchainBlock,
  type InsertBlockchainBlock,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, sql } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // User management
  getUserByBlockpayNumber(blockpayNumber: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  updateUserBalance(userId: string, newBalance: string): Promise<User>;
  getAllUsers(): Promise<User[]>;
  updateUserStatus(userId: string, isActive: boolean): Promise<User>;
  
  // Contacts
  getContacts(userId: string): Promise<Contact[]>;
  addContact(contact: InsertContact): Promise<Contact>;
  updateContact(contactId: string, updates: Partial<InsertContact>): Promise<Contact>;
  deleteContact(contactId: string): Promise<void>;
  
  // Transactions
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getTransactionsByUser(userId: string): Promise<Transaction[]>;
  getAllTransactions(): Promise<Transaction[]>;
  updateTransactionStatus(transactionId: string, status: string, blockchainHash?: string): Promise<Transaction>;
  getPendingTransactions(): Promise<Transaction[]>;
  
  // Messages
  getMessages(userId: string): Promise<Message[]>;
  sendMessage(message: InsertMessage): Promise<Message>;
  markMessageAsRead(messageId: string): Promise<Message>;
  getConversations(userId: string): Promise<any[]>;
  
  // Blockchain
  addBlock(block: InsertBlockchainBlock): Promise<BlockchainBlock>;
  getBlocks(): Promise<BlockchainBlock[]>;
  getLatestBlock(): Promise<BlockchainBlock | undefined>;
}

export class DatabaseStorage implements IStorage {
  // User operations (required for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // User management
  async getUserByBlockpayNumber(blockpayNumber: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.blockpayNumber, blockpayNumber));
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, email));
    return user;
  }

  async updateUserBalance(userId: string, newBalance: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ balance: newBalance, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users).orderBy(desc(users.createdAt));
  }

  async updateUserStatus(userId: string, isActive: boolean): Promise<User> {
    const [user] = await db
      .update(users)
      .set({ isActive, updatedAt: new Date() })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Contacts
  async getContacts(userId: string): Promise<Contact[]> {
    return await db
      .select()
      .from(contacts)
      .where(eq(contacts.userId, userId))
      .orderBy(contacts.name);
  }

  async addContact(contact: InsertContact): Promise<Contact> {
    const [newContact] = await db
      .insert(contacts)
      .values(contact)
      .returning();
    return newContact;
  }

  async updateContact(contactId: string, updates: Partial<InsertContact>): Promise<Contact> {
    const [contact] = await db
      .update(contacts)
      .set(updates)
      .where(eq(contacts.id, contactId))
      .returning();
    return contact;
  }

  async deleteContact(contactId: string): Promise<void> {
    await db.delete(contacts).where(eq(contacts.id, contactId));
  }

  // Transactions
  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [newTransaction] = await db
      .insert(transactions)
      .values(transaction)
      .returning();
    return newTransaction;
  }

  async getTransactionsByUser(userId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(or(eq(transactions.fromUserId, userId), eq(transactions.toUserId, userId)))
      .orderBy(desc(transactions.createdAt));
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .orderBy(desc(transactions.createdAt));
  }

  async updateTransactionStatus(
    transactionId: string,
    status: string,
    blockchainHash?: string
  ): Promise<Transaction> {
    const updateData: any = { status, updatedAt: new Date() };
    if (blockchainHash) {
      updateData.blockchainHash = blockchainHash;
    }

    const [transaction] = await db
      .update(transactions)
      .set(updateData)
      .where(eq(transactions.id, transactionId))
      .returning();
    return transaction;
  }

  async getPendingTransactions(): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.status, 'pending'))
      .orderBy(desc(transactions.createdAt));
  }

  // Messages
  async getMessages(userId: string): Promise<Message[]> {
    return await db
      .select()
      .from(messages)
      .where(or(eq(messages.fromUserId, userId), eq(messages.toUserId, userId)))
      .orderBy(desc(messages.createdAt));
  }

  async sendMessage(message: InsertMessage): Promise<Message> {
    const [newMessage] = await db
      .insert(messages)
      .values(message)
      .returning();
    return newMessage;
  }

  async markMessageAsRead(messageId: string): Promise<Message> {
    const [message] = await db
      .update(messages)
      .set({ isRead: true })
      .where(eq(messages.id, messageId))
      .returning();
    return message;
  }

  async getConversations(userId: string): Promise<any[]> {
    // Get unique conversations with the latest message for each
    const conversations = await db
      .select({
        contactId: sql`CASE WHEN ${messages.fromUserId} = ${userId} THEN ${messages.toUserId} ELSE ${messages.fromUserId} END`.as('contactId'),
        lastMessage: messages.content,
        lastMessageTime: messages.createdAt,
        unreadCount: sql`COUNT(CASE WHEN ${messages.toUserId} = ${userId} AND ${messages.isRead} = false THEN 1 END)`.as('unreadCount'),
      })
      .from(messages)
      .where(or(eq(messages.fromUserId, userId), eq(messages.toUserId, userId)))
      .groupBy(sql`CASE WHEN ${messages.fromUserId} = ${userId} THEN ${messages.toUserId} ELSE ${messages.fromUserId} END`)
      .orderBy(desc(sql`MAX(${messages.createdAt})`));

    return conversations;
  }

  // Blockchain
  async addBlock(block: InsertBlockchainBlock): Promise<BlockchainBlock> {
    const [newBlock] = await db
      .insert(blockchainBlocks)
      .values(block)
      .returning();
    return newBlock;
  }

  async getBlocks(): Promise<BlockchainBlock[]> {
    return await db
      .select()
      .from(blockchainBlocks)
      .orderBy(desc(blockchainBlocks.blockNumber));
  }

  async getLatestBlock(): Promise<BlockchainBlock | undefined> {
    const [block] = await db
      .select()
      .from(blockchainBlocks)
      .orderBy(desc(blockchainBlocks.blockNumber))
      .limit(1);
    return block;
  }
}

export const storage = new DatabaseStorage();
