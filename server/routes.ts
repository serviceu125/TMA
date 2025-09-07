import type { Express } from "express";
import express from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertBookSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
      cb(null, 'book-cover-' + uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: {
    fileSize: 20 * 1024 * 1024, // 20MB limit
  },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Only image files are allowed'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Serve uploaded files
  app.use('/uploads', express.static(uploadDir));

  // Get all books with optional search and filtering
  app.get('/api/books', async (req, res) => {
    try {
      const { search, genre, page = '1', limit = '20' } = req.query;
      const pageNum = parseInt(page as string, 10);
      const limitNum = parseInt(limit as string, 10);
      const offset = (pageNum - 1) * limitNum;

      const books = await storage.getBooks(
        search as string,
        genre as string,
        limitNum,
        offset
      );

      const total = await storage.getBooksCount(search as string, genre as string);

      res.json({
        books,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages: Math.ceil(total / limitNum)
        }
      });
    } catch (error) {
      console.error('Error fetching books:', error);
      res.status(500).json({ message: 'Failed to fetch books' });
    }
  });

  // Get a single book by ID
  app.get('/api/books/:id', async (req, res) => {
    try {
      const { id } = req.params;
      const book = await storage.getBook(id);
      
      if (!book) {
        return res.status(404).json({ message: 'Book not found' });
      }
      
      res.json(book);
    } catch (error) {
      console.error('Error fetching book:', error);
      res.status(500).json({ message: 'Failed to fetch book' });
    }
  });

  // Create a new book with optional cover upload
  app.post('/api/books', (req, res) => {
    upload.single('cover')(req, res, async (err) => {
      if (err) {
        console.error('Upload error:', err);
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ 
            message: 'Файл слишком большой. Максимальный размер: 20MB' 
          });
        }
        if (err.message === 'Only image files are allowed') {
          return res.status(400).json({ 
            message: 'Разрешены только изображения' 
          });
        }
        return res.status(500).json({ message: 'Ошибка загрузки файла' });
      }

      try {
        const bookData = JSON.parse(req.body.bookData || '{}');
        const validatedData = insertBookSchema.parse(bookData);
        
        if (req.file) {
          validatedData.coverUrl = `/uploads/${req.file.filename}`;
        }
        
        const book = await storage.createBook(validatedData);
        res.status(201).json(book);
      } catch (error) {
        console.error('Error creating book:', error);
        if (error instanceof Error && error.message.includes('validation')) {
          res.status(400).json({ message: 'Неверные данные книги', error: error.message });
        } else {
          res.status(500).json({ message: 'Не удалось создать книгу' });
        }
      }
    });
  });

  // Update a book
  app.put('/api/books/:id', (req, res) => {
    upload.single('cover')(req, res, async (err) => {
      if (err) {
        console.error('Upload error:', err);
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(400).json({ 
            message: 'Файл слишком большой. Максимальный размер: 20MB' 
          });
        }
        if (err.message === 'Only image files are allowed') {
          return res.status(400).json({ 
            message: 'Разрешены только изображения' 
          });
        }
        return res.status(500).json({ message: 'Ошибка загрузки файла' });
      }

      try {
        const { id } = req.params;
        const bookData = JSON.parse(req.body.bookData || '{}');
        
        // Validate the update data (partial)
        const validatedData = insertBookSchema.partial().parse(bookData);
        
        if (req.file) {
          validatedData.coverUrl = `/uploads/${req.file.filename}`;
        }
        
        const book = await storage.updateBook(id, validatedData);
        res.json(book);
      } catch (error) {
        console.error('Error updating book:', error);
        if (error instanceof Error && error.message.includes('validation')) {
          res.status(400).json({ message: 'Неверные данные книги', error: error.message });
        } else {
          res.status(500).json({ message: 'Не удалось обновить книгу' });
        }
      }
    });
  });

  // Delete a book
  app.delete('/api/books/:id', async (req, res) => {
    try {
      const { id } = req.params;
      await storage.deleteBook(id);
      res.status(204).send();
    } catch (error) {
      console.error('Error deleting book:', error);
      res.status(500).json({ message: 'Failed to delete book' });
    }
  });

  // Get available genres
  app.get('/api/genres', async (req, res) => {
    try {
      const genres = await storage.getGenres();
      res.json(genres);
    } catch (error) {
      console.error('Error fetching genres:', error);
      res.status(500).json({ message: 'Failed to fetch genres' });
    }
  });

  // Get admin statistics
  app.get('/api/admin/stats', async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error('Error fetching stats:', error);
      res.status(500).json({ message: 'Failed to fetch statistics' });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
