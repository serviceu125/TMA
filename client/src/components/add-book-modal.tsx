import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { X, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { booksApi } from "@/lib/api";
import { insertBookSchema, type Book } from "@shared/schema";
import { z } from "zod";

interface AddBookModalProps {
  isOpen: boolean;
  onClose: () => void;
  editBook?: Book | null;
}

type FormData = z.infer<typeof insertBookSchema>;

export default function AddBookModal({ isOpen, onClose, editBook }: AddBookModalProps) {
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: genres } = useQuery({
    queryKey: ["/api/genres"],
    queryFn: () => booksApi.getGenres(),
  });

  const form = useForm<FormData>({
    resolver: zodResolver(insertBookSchema),
    defaultValues: {
      title: "",
      author: "",
      genre: "",
      series: "",
      description: "",
      duration: "",
      rating: "",
    },
  });

  // Set form values when editing
  useEffect(() => {
    if (editBook) {
      form.reset({
        title: editBook.title,
        author: editBook.author,
        genre: editBook.genre,
        series: editBook.series ?? "",
        description: editBook.description,
        duration: editBook.duration ?? "",
        rating: editBook.rating ?? "",
      });
      if (editBook.coverUrl) {
        setCoverPreview(editBook.coverUrl);
      }
    } else {
      form.reset({
        title: "",
        author: "",
        genre: "",
        series: "",
        description: "",
        duration: "",
        rating: "",
      });
      setCoverPreview(null);
    }
    setCoverFile(null);
  }, [editBook, form]);

  const createMutation = useMutation({
    mutationFn: ({ data, file }: { data: FormData; file?: File }) =>
      booksApi.createBook(data, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/genres"] });
      toast({
        title: "Успешно",
        description: "Книга добавлена",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось добавить книгу",
        variant: "destructive",
      });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data, file }: { id: string; data: Partial<FormData>; file?: File }) =>
      booksApi.updateBook(id, data, file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/genres"] });
      toast({
        title: "Успешно",
        description: "Книга обновлена",
      });
      onClose();
    },
    onError: () => {
      toast({
        title: "Ошибка",
        description: "Не удалось обновить книгу",
        variant: "destructive",
      });
    },
  });

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setCoverFile(file);
      const reader = new FileReader();
      reader.onload = (e) => {
        setCoverPreview(e.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: FormData) => {
    if (editBook) {
      updateMutation.mutate({
        id: editBook.id,
        data,
        file: coverFile || undefined,
      });
    } else {
      createMutation.mutate({
        data,
        file: coverFile || undefined,
      });
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editBook ? "Редактировать книгу" : "Добавить книгу"}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Название</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Введите название книги"
                      {...field}
                      data-testid="input-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="author"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Автор</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Введите имя автора"
                      {...field}
                      data-testid="input-author"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="genre"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Жанр</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-genre">
                        <SelectValue placeholder="Выберите жанр" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="Фантастика">Фантастика</SelectItem>
                      <SelectItem value="Детектив">Детектив</SelectItem>
                      <SelectItem value="Классика">Классика</SelectItem>
                      <SelectItem value="Психология">Психология</SelectItem>
                      <SelectItem value="Бизнес">Бизнес</SelectItem>
                      <SelectItem value="Фэнтези">Фэнтези</SelectItem>
                      <SelectItem value="Роман">Роман</SelectItem>
                      <SelectItem value="История">История</SelectItem>
                      {genres?.map((genre) => (
                        <SelectItem key={genre} value={genre}>
                          {genre}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="series"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Цикл/Серия</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Название серии (опционально)"
                      {...field}
                      data-testid="input-series"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">
                Обложка
              </label>
              <div className="border-2 border-dashed border-border rounded-lg p-6 text-center hover:border-primary transition-colors cursor-pointer relative">
                {coverPreview ? (
                  <div className="space-y-2">
                    <img
                      src={coverPreview}
                      alt="Preview"
                      className="max-w-full max-h-32 mx-auto rounded"
                    />
                    <p className="text-xs text-muted-foreground">
                      Нажмите для изменения
                    </p>
                  </div>
                ) : (
                  <div>
                    <Upload className="mx-auto h-8 w-8 text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">
                      Нажмите или перетащите изображение
                    </p>
                  </div>
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  data-testid="input-cover"
                />
              </div>
            </div>

            <FormField
              control={form.control}
              name="duration"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Длительность</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Например: 8ч 45м"
                      {...field}
                      data-testid="input-duration"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="rating"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Рейтинг</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Например: 4.2"
                      {...field}
                      data-testid="input-rating"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Описание</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Краткое описание книги"
                      className="resize-none"
                      rows={4}
                      {...field}
                      data-testid="textarea-description"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1"
                data-testid="button-cancel"
              >
                Отмена
              </Button>
              <Button
                type="submit"
                disabled={isPending}
                className="flex-1"
                data-testid="button-submit"
              >
                {isPending
                  ? "Сохранение..."
                  : editBook
                  ? "Обновить"
                  : "Добавить"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
