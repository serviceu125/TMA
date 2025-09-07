import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Plus, Edit, Trash2, Upload, Download, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import AddBookModal from "@/components/add-book-modal";
import AdminAuth from "@/components/admin-auth";
import { booksApi } from "@/lib/api";
import type { Book } from "@shared/schema";

export default function Admin() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: stats } = useQuery({
    queryKey: ["/api/admin/stats"],
    queryFn: () => booksApi.getStats(),
  });

  const { data: booksData } = useQuery({
    queryKey: ["/api/books", "", "", 1],
    queryFn: () => booksApi.getBooks({ limit: 10 }),
  });

  const deleteMutation = useMutation({
    mutationFn: booksApi.deleteBook,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Успешно",
        description: "Книга удалена",
      });
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось удалить книгу",
        variant: "destructive",
      });
    },
  });

  const handleDelete = (id: string) => {
    if (confirm("Вы уверены, что хотите удалить эту книгу?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleEdit = (book: Book) => {
    setEditingBook(book);
    setIsAddModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsAddModalOpen(false);
    setEditingBook(null);
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    toast({
      title: "Выход выполнен",
      description: "Вы вышли из админ панели",
    });
  };

  if (!isAuthenticated) {
    return <AdminAuth onAuthenticated={() => setIsAuthenticated(true)} />;
  }

  return (
    <div className="pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-foreground">Админ панель</h1>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            data-testid="button-logout"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4">
        <div className="mb-6">
          <h2 className="text-lg font-semibold mb-4">Управление каталогом</h2>
          
          {/* Admin Stats */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-primary" data-testid="text-total-books">
                  {stats?.totalBooks || 0}
                </div>
                <div className="text-sm text-muted-foreground">Всего книг</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-accent" data-testid="text-total-genres">
                  {stats?.totalGenres || 0}
                </div>
                <div className="text-sm text-muted-foreground">Жанров</div>
              </CardContent>
            </Card>
          </div>

          {/* Admin Actions */}
          <div className="space-y-3">
            <Button
              className="w-full"
              onClick={() => setIsAddModalOpen(true)}
              data-testid="button-add-book"
            >
              <Plus className="mr-2 h-4 w-4" />
              Добавить книгу
            </Button>
            <Button variant="secondary" className="w-full" data-testid="button-import">
              <Upload className="mr-2 h-4 w-4" />
              Импорт каталога
            </Button>
            <Button variant="outline" className="w-full" data-testid="button-export">
              <Download className="mr-2 h-4 w-4" />
              Экспорт данных
            </Button>
          </div>
        </div>

        {/* Recent Books */}
        <div className="space-y-3">
          <h3 className="font-medium text-foreground mb-3">Последние добавленные</h3>
          
          {booksData?.books.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Книги не найдены</p>
            </div>
          ) : (
            booksData?.books.map((book) => (
              <Card key={book.id}>
                <CardContent className="p-3">
                  <div className="flex items-center gap-3">
                    {book.coverUrl ? (
                      <img
                        src={book.coverUrl}
                        alt={book.title}
                        className="w-12 h-16 object-cover rounded"
                      />
                    ) : (
                      <div className="w-12 h-16 bg-muted rounded flex items-center justify-center">
                        <span className="text-xs text-muted-foreground">No Image</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h4 className="font-medium text-sm text-foreground truncate" data-testid={`text-book-title-${book.id}`}>
                        {book.title}
                      </h4>
                      <p className="text-xs text-muted-foreground" data-testid={`text-book-author-${book.id}`}>
                        {book.author}
                      </p>
                      <span className="inline-block px-2 py-0.5 bg-accent/10 text-accent text-xs rounded-full mt-1">
                        {book.genre}
                      </span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEdit(book)}
                        data-testid={`button-edit-${book.id}`}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(book.id)}
                        disabled={deleteMutation.isPending}
                        data-testid={`button-delete-${book.id}`}
                      >
                        <Trash2 className="h-3 w-3 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </main>

      {/* Floating Action Button */}
      <Button
        className="fixed bottom-20 right-6 w-14 h-14 rounded-full shadow-lg"
        onClick={() => setIsAddModalOpen(true)}
        data-testid="button-fab-add"
      >
        <Plus className="h-6 w-6" />
      </Button>

      {/* Add/Edit Book Modal */}
      <AddBookModal
        isOpen={isAddModalOpen}
        onClose={handleCloseModal}
        editBook={editingBook}
      />
    </div>
  );
}
