export default function Pagination({
  page,
  total,
  size,
  onPage,
}: {
  page: number;
  total: number;
  size: number;
  onPage: (p: number) => void;
}) {
  const pages = Math.max(1, Math.ceil(total / size));
  const start = Math.max(1, Math.min(page - 2, pages - 4));
  return (
    <div className="pagination">
      <span>
        Showing {total ? (page - 1) * size + 1 : 0}–{Math.min(page * size, total)} of {total} complaints
      </span>
      <div>
        <button aria-label="Previous page" disabled={page <= 1} onClick={() => onPage(page - 1)}>
          ‹
        </button>
        {Array.from({ length: Math.min(5, pages) }, (_, i) => (
          <button
            className={page === i + start ? "active" : ""}
            key={i}
            onClick={() => onPage(i + start)}
          >
            {i + start}
          </button>
        ))}
        <button aria-label="Next page" disabled={page >= pages} onClick={() => onPage(page + 1)}>
          ›
        </button>
      </div>
    </div>
  );
}
