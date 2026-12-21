import * as LucideIcons from "lucide-react";
import useResource from "../../hooks/useResource";
import { getCreatorBooks } from "../../api/public-api";

export const BookCard = ({ book }) => (
  <div className="book-showcase">
    <div className="book-cover-container">
      <div className="book-cover-3d">
        <div className="book-front">
          <img src={book.cover} alt={book.title} className="book-img" />
        </div>
        <div className="book-spine"></div>
      </div>
    </div>
    <div className="book-details">
      <h2>{book.title}</h2>
      <div className="book-author">by {book.author}</div>
      <p className="book-desc">{book.desc}</p>
      <div className="book-actions">
        <button className="read-btn"><LucideIcons.BookOpen size={18} /> Sample</button>
        <button className="outline-btn"><LucideIcons.Share2 size={18} /> Share</button>
      </div>
    </div>
  </div>
);

export const LibraryView = () => {
  const { data: books = [], fallback } = useResource("creator-books", getCreatorBooks);
  if (fallback) return fallback;

  return (
    <div className="library-layout">
      <div className="section-header center">
        <h2>Published Works</h2>
        <p>Stories penned in the quiet hours.</p>
      </div>
      {books.map((b, i) => <BookCard key={b.id || b._id || i} book={b} />)}
    </div>
  );
};

export default LibraryView;
