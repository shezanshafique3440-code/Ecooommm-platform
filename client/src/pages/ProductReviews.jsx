import { useSearchParams } from 'react-router-dom';
import useApi from '../lib/useApi';
import { Card, EmptyState, ErrorState, Pagination, Rating, Spinner } from '../components/ui';

export default function ProductReviews() {
  const [params, setParams] = useSearchParams();
  const page = Number(params.get('page')) || 1;

  const { data, loading, error, reload } = useApi('/products/reviews/all', { page });

  return (
    <Card title="Product Reviews">
      {loading && <Spinner label="Loading reviews" />}
      {error && <ErrorState message={error} onRetry={reload} />}

      {data && !loading && !error && (
        <>
          <div className="scroll-x">
            <table className="data-table">
              <thead>
                <tr>
                  <th className="w-24">#</th>
                  <th>Product</th>
                  <th className="w-44">Rating</th>
                </tr>
              </thead>
              {data.data.length > 0 && (
                <tbody>
                  {data.data.map((review, i) => (
                    <tr key={review.id}>
                      <td>{(data.meta.page - 1) * data.meta.perPage + i + 1}</td>
                      <td>
                        <p className="leading-snug">{review.product?.name}</p>
                        {review.comment && (
                          <p className="mt-1 text-[11.5px] text-ink-mute">“{review.comment}”</p>
                        )}
                        <p className="mt-1 text-[11.5px] text-ink-mute">by {review.customerName}</p>
                      </td>
                      <td>
                        <Rating value={review.rating} size={14} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>

          {data.data.length === 0 && <EmptyState message="Nothing found" />}

          <Pagination
            page={data.meta.page}
            lastPage={data.meta.lastPage}
            onChange={(p) => setParams({ page: String(p) })}
          />
        </>
      )}
    </Card>
  );
}
