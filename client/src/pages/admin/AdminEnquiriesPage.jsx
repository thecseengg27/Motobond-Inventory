import { useCallback, useEffect, useState } from 'react';
import { Mail, Building2, Phone } from 'lucide-react';
import { api } from '../../services/api';
import { formatDateTime } from '../../utils/formatters';
import Card from '../../components/ui/Card';
import Badge from '../../components/ui/Badge';
import Pagination from '../../components/ui/Pagination';
import { TableSkeleton } from '../../components/ui/Skeleton';
import { useToast } from '../../components/ui/Toast';

const STATUS_BADGES = {
  new: 'info',
  reviewed: 'warning',
  contacted: 'success',
  closed: 'neutral',
};

export default function AdminEnquiriesPage() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 20, totalPages: 1 });
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const fetchEnquiries = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.getEnquiries({ status: statusFilter, page, limit: 20 });
      setItems(res.data || []);
      setMeta(res.meta || { total: 0, page: 1, limit: 20, totalPages: 1 });
    } catch (err) {
      toast.error(err.message || 'Failed to load enquiries.');
    } finally {
      setLoading(false);
    }
  }, [statusFilter, page, toast]);

  useEffect(() => {
    fetchEnquiries();
  }, [fetchEnquiries]);

  const handleStatusChange = async (id, nextStatus) => {
    try {
      await api.updateEnquiryStatus(id, nextStatus);
      toast.success(`Enquiry marked as ${nextStatus}`);
      fetchEnquiries();
      window.dispatchEvent(new CustomEvent('motobond:inventory-updated'));
    } catch (err) {
      toast.error(err.message || 'Failed to update enquiry status.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-bold text-slate-900">Customer Enquiries</h1>
          <p className="mt-1 text-sm text-slate-600">
            B2B quote requests and technical enquiries submitted from the Motobond Industries
            website.
          </p>
        </div>
        <select
          aria-label="Filter enquiries by status"
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="min-h-[44px] rounded-lg border border-slate-300 bg-white px-3.5 text-sm font-medium text-slate-800"
        >
          <option value="all">All Statuses</option>
          <option value="new">New</option>
          <option value="reviewed">Reviewed</option>
          <option value="contacted">Contacted</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {loading ? (
        <TableSkeleton rows={5} cols={4} />
      ) : items.length === 0 ? (
        <Card className="py-12 text-center">
          <p className="text-sm font-semibold text-slate-800">No enquiries found</p>
          <p className="mt-1 text-xs text-slate-500">
            New B2B quote requests submitted via the Contact page will appear here.
          </p>
        </Card>
      ) : (
        <div className="space-y-4">
          {items.map((enq) => (
            <Card key={enq._id}>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="text-base font-bold text-slate-900">{enq.name}</h2>
                    <Badge variant={STATUS_BADGES[enq.status] || 'neutral'}>
                      {enq.status.toUpperCase()}
                    </Badge>
                    {enq.productInterest && (
                      <Badge variant="navy">{enq.productInterest}</Badge>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-x-5 gap-y-1 text-xs text-slate-600">
                    {enq.company && (
                      <span className="inline-flex items-center gap-1">
                        <Building2 className="h-3.5 w-3.5 text-slate-400" /> {enq.company}
                      </span>
                    )}
                    <a
                      href={`mailto:${enq.email}`}
                      className="inline-flex items-center gap-1 text-blue-700 hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" /> {enq.email}
                    </a>
                    {enq.phone && (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3.5 w-3.5 text-slate-400" /> {enq.phone}
                      </span>
                    )}
                    <span className="text-slate-400">{formatDateTime(enq.createdAt)}</span>
                  </div>
                  <p className="pt-1 text-sm leading-relaxed text-slate-700">{enq.message}</p>
                </div>

                <div className="shrink-0">
                  <label className="sr-only" htmlFor={`enq-${enq._id}`}>
                    Status
                  </label>
                  <select
                    id={`enq-${enq._id}`}
                    value={enq.status}
                    onChange={(e) => handleStatusChange(enq._id, e.target.value)}
                    className="min-h-[40px] rounded-lg border border-slate-300 bg-white px-3 text-xs font-semibold text-slate-800"
                  >
                    <option value="new">New</option>
                    <option value="reviewed">Reviewed</option>
                    <option value="contacted">Contacted</option>
                    <option value="closed">Closed</option>
                  </select>
                </div>
              </div>
            </Card>
          ))}

          <Pagination
            page={meta.page}
            totalPages={meta.totalPages}
            total={meta.total}
            limit={meta.limit}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
