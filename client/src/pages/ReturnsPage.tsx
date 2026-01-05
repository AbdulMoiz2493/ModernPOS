import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import { useState } from 'react';
import Layout from '../components/Layout';

interface ReturnRequest {
  id: string;
  item_name: string;
  sale_id: string;
  status: string;
  reason: string;
  refund_amount: number;
  requested_at: string;
}

async function fetchReturns(): Promise<ReturnRequest[]> {
  const { data } = await api.get<ReturnRequest[]>('/returns');
  return data;
}

export default function ReturnsPage() {
  const queryClient = useQueryClient();
  const [itemId, setItemId] = useState('');
  const [saleId, setSaleId] = useState('');
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const { data: returns, isLoading } = useQuery({ queryKey: ['returns'], queryFn: fetchReturns });

  const createReturnMutation = useMutation({
    mutationFn: async () => {
      if (!itemId || !reason) throw new Error('Please fill Item ID and reason');
      await api.post('/returns', { item_id: itemId, sale_id: saleId || undefined, reason });
    },
    onSuccess: () => {
      setItemId('');
      setSaleId('');
      setReason('');
      setError('');
      queryClient.invalidateQueries({ queryKey: ['returns'] });
    },
    onError: (err: Error) => setError(err.message || 'Failed to create return request'),
  });

  const approveReturnMutation = useMutation({
    mutationFn: async (returnId: string) => { await api.post(`/returns/${returnId}/approve`); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['returns'] }),
  });

  const rejectReturnMutation = useMutation({
    mutationFn: async (returnId: string) => { await api.post(`/returns/${returnId}/reject`); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['returns'] }),
  });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED': return 'success';
      case 'REJECTED': return 'danger';
      default: return 'warning';
    }
  };

  return (
    <Layout title="Returns" subtitle="Process and manage item returns">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Create Return Request */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ marginBottom: 20 }}>New Return Request</h3>
          {error && (
            <div style={{ 
              padding: '12px 16px',
              background: 'rgba(244, 63, 94, 0.1)',
              border: '1px solid rgba(244, 63, 94, 0.3)',
              borderRadius: 8,
              color: 'var(--danger-light)',
              fontSize: '0.9rem',
              marginBottom: 16
            }}>
              {error}
            </div>
          )}
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div style={{ 
              padding: 12, 
              background: 'rgba(6, 182, 212, 0.1)', 
              borderRadius: 8, 
              marginBottom: 8,
              fontSize: '0.85rem',
              color: 'var(--text-secondary)'
            }}>
              💡 Tip: Go to Sales → Purchase History to find Item ID and Sale ID
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Item ID</label>
              <input className="input" placeholder="Paste item ID from purchase history" value={itemId} onChange={(e) => setItemId(e.target.value)} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Sale ID (optional)</label>
              <input className="input" placeholder="Paste sale ID from purchase history (optional)" value={saleId} onChange={(e) => setSaleId(e.target.value)} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Reason</label>
              <textarea className="input" placeholder="Describe the reason for return..." value={reason} onChange={(e) => setReason(e.target.value)} style={{ minHeight: 100 }} />
            </div>

            <button className="button" onClick={() => createReturnMutation.mutate()} disabled={createReturnMutation.isPending} style={{ marginTop: 8 }}>
              {createReturnMutation.isPending ? 'Submitting...' : 'Submit Return Request'}
            </button>
          </div>
        </div>

        {/* Return Requests List */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ margin: 0 }}>Return Requests</h3>
            <span className="badge info">{returns?.length || 0} total</span>
          </div>
          
          {isLoading ? (
            <div className="animate-pulse" style={{ color: 'var(--muted)', padding: 40, textAlign: 'center' }}>Loading...</div>
          ) : returns && returns.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 500, overflowY: 'auto' }}>
              {returns.map(ret => (
                <div key={ret.id} className="animate-fade-in" style={{ 
                  padding: 16, 
                  background: 'var(--input-bg)', 
                  borderRadius: 12
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>{ret.item_name}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        Sale: {ret.sale_id?.slice(0, 8) || 'N/A'}...
                      </div>
                    </div>
                    <span className={`badge ${getStatusBadge(ret.status)}`}>{ret.status}</span>
                  </div>
                  
                  <div style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 8 }}>
                    {ret.reason}
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                      Refund: ${ret.refund_amount.toFixed(2)}
                    </span>
                    
                    {ret.status === 'PENDING' && (
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button className="button sm" onClick={() => approveReturnMutation.mutate(ret.id)} disabled={approveReturnMutation.isPending}>
                          Approve
                        </button>
                        <button className="button sm outline" onClick={() => rejectReturnMutation.mutate(ret.id)} disabled={rejectReturnMutation.isPending}>
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No return requests</div>
          )}
        </div>
      </div>
    </Layout>
  );
}
