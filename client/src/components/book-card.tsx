import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import type { Book } from "@shared/schema";

interface BookCardProps {
  book: Book;
}

export default function BookCard({ book }: BookCardProps) {
  const [, setLocation] = useLocation();

  const handleClick = () => {
    setLocation(`/book/${book.id}`);
  };

  return (
    <Card 
      className="cursor-pointer transition-all hover:shadow-md hover:-translate-y-1 active:translate-y-0"
      onClick={handleClick}
      data-testid={`card-book-${book.id}`}
    >
      <CardContent className="p-3">
        {book.coverUrl ? (
          <img
            src={book.coverUrl}
            alt={book.title}
            className="w-full h-32 object-cover rounded-md mb-2"
          />
        ) : (
          <div className="w-full h-32 bg-muted rounded-md mb-2 flex items-center justify-center">
            <span className="text-xs text-muted-foreground">No Image</span>
          </div>
        )}
        <div className="space-y-1">
          <h3 className="font-medium text-sm text-foreground line-clamp-2" data-testid={`text-title-${book.id}`}>
            {book.title}
          </h3>
          <p className="text-xs text-muted-foreground" data-testid={`text-author-${book.id}`}>
            {book.author}
          </p>
          <div className="flex items-center gap-1">
            <Badge variant="secondary" className="text-xs" data-testid={`badge-genre-${book.id}`}>
              {book.genre}
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground line-clamp-2" data-testid={`text-description-${book.id}`}>
            {book.description}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
