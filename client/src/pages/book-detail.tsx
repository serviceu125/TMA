import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Play, Heart, Share } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { booksApi } from "@/lib/api";
import { useLocation, useRoute } from "wouter";

export default function BookDetail() {
  const [, setLocation] = useLocation();
  const [match, params] = useRoute("/book/:id");
  const bookId = params?.id;

  const { data: book, isLoading } = useQuery({
    queryKey: ["/api/books", bookId],
    queryFn: () => booksApi.getBook(bookId!),
    enabled: !!bookId,
  });

  if (!match || !bookId) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Книга не найдена</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="p-4 pb-20">
        <div className="animate-pulse">
          <div className="h-8 bg-muted rounded mb-4" />
          <div className="flex gap-4 mb-4">
            <div className="w-24 h-36 bg-muted rounded-lg" />
            <div className="flex-1 space-y-2">
              <div className="h-6 bg-muted rounded" />
              <div className="h-4 bg-muted rounded w-3/4" />
              <div className="h-4 bg-muted rounded w-1/2" />
            </div>
          </div>
          <div className="space-y-2">
            <div className="h-4 bg-muted rounded" />
            <div className="h-4 bg-muted rounded" />
            <div className="h-4 bg-muted rounded w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <p className="text-muted-foreground">Книга не найдена</p>
      </div>
    );
  }

  return (
    <div className="p-4 pb-20">
      <div className="mb-4">
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className="mb-4"
          data-testid="button-back"
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Назад к каталогу
        </Button>
        
        <div className="flex gap-4 mb-4">
          {book.coverUrl ? (
            <img
              src={book.coverUrl}
              alt={book.title}
              className="w-24 h-36 object-cover rounded-lg flex-shrink-0"
            />
          ) : (
            <div className="w-24 h-36 bg-muted rounded-lg flex items-center justify-center">
              <span className="text-xs text-muted-foreground">No Image</span>
            </div>
          )}
          <div className="flex-1">
            <h1 className="text-xl font-bold text-foreground mb-2" data-testid="text-book-title">
              {book.title}
            </h1>
            <p className="text-muted-foreground mb-2" data-testid="text-book-author">
              {book.author}
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              <Badge variant="secondary" data-testid="badge-genre">
                {book.genre}
              </Badge>
              {book.series && (
                <Badge variant="outline" data-testid="badge-series">
                  {book.series}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-4 text-sm text-muted-foreground">
              {book.duration && (
                <span data-testid="text-duration">
                  <i className="fas fa-clock mr-1"></i>
                  {book.duration}
                </span>
              )}
              {book.rating && (
                <span data-testid="text-rating">
                  <i className="fas fa-star mr-1"></i>
                  {book.rating}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h3 className="font-medium text-foreground mb-2">Описание</h3>
            <p className="text-sm text-muted-foreground leading-relaxed" data-testid="text-description">
              {book.description}
            </p>
          </div>

          <div className="flex gap-3">
            <Button className="flex-1" data-testid="button-play">
              <Play className="mr-2 h-4 w-4" />
              Слушать
            </Button>
            <Button variant="outline" size="icon" data-testid="button-favorite">
              <Heart className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="icon" data-testid="button-share">
              <Share className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
