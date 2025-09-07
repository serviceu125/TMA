import { books, users, type Book, type InsertBook, type User, type InsertUser } from "@shared/schema";
import { db } from "./db";
import { eq, ilike, or, sql } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  // Book operations
  getBooks(search?: string, genre?: string, limit?: number, offset?: number): Promise<Book[]>;
  getBook(id: string): Promise<Book | undefined>;
  createBook(book: InsertBook): Promise<Book>;
  updateBook(id: string, book: Partial<InsertBook>): Promise<Book>;
  deleteBook(id: string): Promise<void>;
  getBooksCount(search?: string, genre?: string): Promise<number>;
  getGenres(): Promise<string[]>;
  getStats(): Promise<{ totalBooks: number; totalGenres: number }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    const [createdUser] = await db.insert(users).values(user).returning();
    return createdUser;
  }

  // Book operations
  async getBooks(search?: string, genre?: string, limit = 20, offset = 0): Promise<Book[]> {
    let query = db.select().from(books);
    
    const conditions = [];
    if (search) {
      conditions.push(
        or(
          ilike(books.title, `%${search}%`),
          ilike(books.author, `%${search}%`),
          ilike(books.description, `%${search}%`)
        )
      );
    }
    
    if (genre) {
      conditions.push(eq(books.genre, genre));
    }
    
    if (conditions.length === 1) {
      query = query.where(conditions[0]!);
    } else if (conditions.length > 1) {
      query = query.where(sql`${conditions[0]} AND ${conditions[1]}`);
    }
    
    const result = await query
      .orderBy(books.createdAt)
      .limit(limit)
      .offset(offset);
    
    return result;
  }

  async getBook(id: string): Promise<Book | undefined> {
    const [book] = await db.select().from(books).where(eq(books.id, id));
    return book || undefined;
  }

  async createBook(insertBook: InsertBook): Promise<Book> {
    const [book] = await db.insert(books).values({
      ...insertBook,
      id: randomUUID(),
      createdAt: new Date(),
      updatedAt: new Date(),
    }).returning();
    return book;
  }

  async updateBook(id: string, updateData: Partial<InsertBook>): Promise<Book> {
    const [book] = await db
      .update(books)
      .set({ ...updateData, updatedAt: new Date() })
      .where(eq(books.id, id))
      .returning();
    return book;
  }

  async deleteBook(id: string): Promise<void> {
    await db.delete(books).where(eq(books.id, id));
  }

  async getBooksCount(search?: string, genre?: string): Promise<number> {
    let query = db.select({ count: sql<number>`count(*)` }).from(books);
    
    const conditions = [];
    if (search) {
      conditions.push(
        or(
          ilike(books.title, `%${search}%`),
          ilike(books.author, `%${search}%`),
          ilike(books.description, `%${search}%`)
        )
      );
    }
    
    if (genre) {
      conditions.push(eq(books.genre, genre));
    }
    
    if (conditions.length === 1) {
      query = query.where(conditions[0]!);
    } else if (conditions.length > 1) {
      query = query.where(sql`${conditions[0]} AND ${conditions[1]}`);
    }
    
    const [result] = await query;
    return result.count;
  }

  async getGenres(): Promise<string[]> {
    const result = await db
      .selectDistinct({ genre: books.genre })
      .from(books)
      .orderBy(books.genre);
    return result.map(r => r.genre);
  }

  async getStats(): Promise<{ totalBooks: number; totalGenres: number }> {
    const [booksCount] = await db.select({ count: sql<number>`count(*)` }).from(books);
    const [genresCount] = await db.select({ count: sql<number>`count(distinct ${books.genre})` }).from(books);
    
    return {
      totalBooks: booksCount.count,
      totalGenres: genresCount.count,
    };
  }
}

export const storage = new DatabaseStorage();
