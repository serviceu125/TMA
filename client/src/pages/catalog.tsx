import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Search, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import BookCard from "@/components/book-card";
import { booksApi } from "@/lib/api";
import { useLocation } from "wouter";

export default function Catalog() {
  const [, setLocation] = useLocation();
  const [search, setSearch] = useState("");
  const [selectedGenre, setSelectedGenre] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [page, setPage] = useState(1);

  const { data: booksData, isLoading } = useQuery({
    queryKey: ["/api/books", search, selectedGenre, page],
    queryFn: () => booksApi.getBooks({ search, genre: selectedGenre, page }),
  });

  const { data: genres } = useQuery({
    queryKey: ["/api/genres"],
    queryFn: () => booksApi.getGenres(),
  });

  const handleGenreClick = (genre: string) => {
    setSelectedGenre(selectedGenre === genre ? "" : genre);
    setPage(1);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
  };

  const handleLoadMore = () => {
    if (booksData && page < booksData.pagination.totalPages) {
      setPage(page + 1);
    }
  };

  return (
    <div className="pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-semibold text-foreground">Аудиокниги</h1>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              data-testid="button-search"
            >
              <Search className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/admin")}
              data-testid="button-admin"
            >
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Search Bar */}
      {isSearchOpen && (
        <div className="bg-card border-b border-border px-4 py-3">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Input
              type="text"
              placeholder="Поиск книг, авторов, жанров..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
              data-testid="input-search"
            />
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          </form>
        </div>
      )}

      {/* Genre Filter */}
      <div className="px-4 py-3 border-b border-border bg-card">
        <div className="flex gap-2 overflow-x-auto pb-2">
          <Button
            variant={selectedGenre === "" ? "default" : "secondary"}
            size="sm"
            onClick={() => handleGenreClick("")}
            className="whitespace-nowrap flex-shrink-0"
            data-testid="button-genre-all"
          >
            Все
          </Button>
          {genres?.map((genre) => (
            <Button
              key={genre}
              variant={selectedGenre === genre ? "default" : "secondary"}
              size="sm"
              onClick={() => handleGenreClick(genre)}
              className="whitespace-nowrap flex-shrink-0"
              data-testid={`button-genre-${genre.toLowerCase()}`}
            >
              {genre}
            </Button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <main className="p-4">
        <div className="mb-4">
          <h2 className="text-lg font-semibold mb-4">
            {search ? `Результаты поиска: "${search}"` : selectedGenre ? `Жанр: ${selectedGenre}` : "Каталог книг"}
          </h2>
          
          {isLoading ? (
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="bg-muted animate-pulse rounded-lg h-48" />
              ))}
            </div>
          ) : booksData?.books.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">Книги не найдены</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {booksData?.books.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}

          {/* Load More Button */}
          {booksData && booksData.pagination.page < booksData.pagination.totalPages && (
            <div className="flex justify-center mt-6">
              <Button
                variant="outline"
                onClick={handleLoadMore}
                data-testid="button-load-more"
              >
                Загрузить ещё
              </Button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
