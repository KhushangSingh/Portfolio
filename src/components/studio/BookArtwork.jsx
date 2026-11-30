export default function BookArtwork({ book, face = 'cover', decorative = false }) {
  if (face === 'spine') {
    if (book.spine) {
      return <img className="studio-book-art" src={book.spine} alt="" decoding="async" draggable="false" />;
    }
    return (
      <span className="studio-shelf-spine-art" aria-hidden="true">
        <span>{book.title}</span>
        <small>{book.year}</small>
      </span>
    );
  }
  return <img className="studio-book-art" src={book.cover} alt={decorative ? '' : `Cover of ${book.title}`}
    decoding="async" draggable="false" />;
}
