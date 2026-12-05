import { ChevronLeft, ChevronRight } from 'lucide-react';
export default function Pagination({ page, pages, total, onChange }) {
  if (pages <= 1) return null;
  return (
    <div className="pagination">
      <span>
        Showing page <strong>{page}</strong> of <strong>{pages}</strong> · {total} results
      </span>
      <div>
        <button
          className="button button-secondary button-small"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
          <span>Previous</span>
        </button>
        <button
          className="button button-secondary button-small"
          onClick={() => onChange(page + 1)}
          disabled={page >= pages}
          aria-label="Next page"
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
      </div>
    </div>
  );
}
