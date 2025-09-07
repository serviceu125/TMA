import { apiRequest } from "@/lib/queryClient";
import type { Book, InsertBook } from "@shared/schema";

export interface BooksResponse {
  books: Book[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface AdminStats {
  totalBooks: number;
  totalGenres: number;
}

export const booksApi = {
  getBooks: async (params?: {
    search?: string;
    genre?: string;
    page?: number;
    limit?: number;
  }): Promise<BooksResponse> => {
    const searchParams = new URLSearchParams();
    if (params?.search) searchParams.set('search', params.search);
    if (params?.genre) searchParams.set('genre', params.genre);
    if (params?.page) searchParams.set('page', params.page.toString());
    if (params?.limit) searchParams.set('limit', params.limit.toString());
    
    const response = await fetch(`/api/books?${searchParams.toString()}`);
    if (!response.ok) throw new Error('Failed to fetch books');
    return response.json();
  },

  getBook: async (id: string): Promise<Book> => {
    const response = await fetch(`/api/books/${id}`);
    if (!response.ok) throw new Error('Failed to fetch book');
    return response.json();
  },

  createBook: async (bookData: InsertBook, coverFile?: File): Promise<Book> => {
    const formData = new FormData();
    formData.append('bookData', JSON.stringify(bookData));
    if (coverFile) {
      formData.append('cover', coverFile);
    }

    const response = await fetch('/api/books', {
      method: 'POST',
      body: formData,
    });
    
    if (!response.ok) throw new Error('Failed to create book');
    return response.json();
  },

  updateBook: async (id: string, bookData: Partial<InsertBook>, coverFile?: File): Promise<Book> => {
    const formData = new FormData();
    formData.append('bookData', JSON.stringify(bookData));
    if (coverFile) {
      formData.append('cover', coverFile);
    }

    const response = await fetch(`/api/books/${id}`, {
      method: 'PUT',
      body: formData,
    });
    
    if (!response.ok) throw new Error('Failed to update book');
    return response.json();
  },

  deleteBook: async (id: string): Promise<void> => {
    const response = await fetch(`/api/books/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) throw new Error('Failed to delete book');
  },

  getGenres: async (): Promise<string[]> => {
    const response = await fetch('/api/genres');
    if (!response.ok) throw new Error('Failed to fetch genres');
    return response.json();
  },

  getStats: async (): Promise<AdminStats> => {
    const response = await fetch('/api/admin/stats');
    if (!response.ok) throw new Error('Failed to fetch stats');
    return response.json();
  },
};
