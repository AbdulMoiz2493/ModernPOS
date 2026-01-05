import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import { Item } from '../types';
import { useState } from 'react';
import CustomSelect from '../components/CustomSelect';
import Layout from '../components/Layout';

interface Rental {
  id: string;
  item_name: string;
  customer_name: string;
  customer_phone: string;
  rental_start: string;
  due_date: string;
  returned_date: string | null;
  daily_rate: number;
  late_fee: number;
  status: string;
}

async function fetchItems(): Promise<Item[]> {
  const { data } = await api.get<Item[]>('/items');
  return data;
}

async function fetchRentals(): Promise<Rental[]> {
  const { data } = await api.get<Rental[]>('/rentals');
  return data;
}

export default function RentalsPage() {
  const queryClient = useQueryClient();
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');

  const { data: items } = useQuery({ queryKey: ['items'], queryFn: fetchItems });
  const { data: rentals, isLoading: rentalsLoading } = useQuery({ queryKey: ['rentals'], queryFn: fetchRentals });

  const createRentalMutation = useMutation({
    mutationFn: async () => {
      if (!selectedItemId || !customerName || !customerPhone || !dueDate) {
        throw new Error('Please fill all fields');
      }
      await api.post('/rentals', {
        item_id: selectedItemId,
        customer_name: customerName,
        customer_phone: customerPhone,
        due_date: dueDate,
      });
    },
    onSuccess: () => {
      setSelectedItemId('');
      setCustomerName('');
      setCustomerPhone('');
      setDueDate('');
      setError('');
      queryClient.invalidateQueries({ queryKey: ['rentals'] });
    },
    onError: (err: Error) => setError(err.message || 'Failed to create rental'),
  });

  const returnItemMutation = useMutation({
    mutationFn: async (rentalId: string) => {
      await api.post(`/rentals/${rentalId}/return`);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rentals'] }),
    onError: () => setError('Failed to return item'),
  });

  return (
    <Layout title="Rentals" subtitle="Manage equipment and item rentals">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}>
        {/* Create Rental */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ marginBottom: 20 }}>New Rental</h3>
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
            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Item</label>
              <CustomSelect
                value={selectedItemId}
                onChange={(val) => setSelectedItemId(val as string)}
                options={items?.map(item => ({
                  value: item.id,
                  label: `${item.name} - ${item.quantity} in stock`
                })) || []}
                placeholder="Select item to rent..."
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Customer Name</label>
              <input className="input" placeholder="John Doe" value={customerName} onChange={(e) => setCustomerName(e.target.value)} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Phone Number</label>
              <input className="input" placeholder="+1 234 567 8900" value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Due Date</label>
              <input className="input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
            </div>

            <button className="button" onClick={() => createRentalMutation.mutate()} disabled={createRentalMutation.isPending} style={{ marginTop: 8 }}>
              {createRentalMutation.isPending ? 'Creating...' : 'Create Rental'}
            </button>
          </div>
        </div>

        {/* Active Rentals */}
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ margin: 0 }}>Active Rentals</h3>
            <span className="badge info">{rentals?.length || 0} active</span>
          </div>
          
          {rentalsLoading ? (
            <div className="animate-pulse" style={{ color: 'var(--muted)', padding: 40, textAlign: 'center' }}>Loading...</div>
          ) : rentals && rentals.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxHeight: 500, overflowY: 'auto' }}>
              {rentals.map(rental => (
                <div key={rental.id} className="animate-fade-in" style={{ 
                  padding: 16, 
                  background: 'var(--input-bg)', 
                  borderRadius: 12,
                  border: rental.late_fee > 0 ? '1px solid var(--danger)' : '1px solid var(--border)'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                    <div>
                      <div style={{ fontWeight: 600, marginBottom: 4 }}>{rental.item_name}</div>
                      <div style={{ color: 'var(--text-secondary)', fontSize: '0.85rem' }}>
                        {rental.customer_name} • {rental.customer_phone}
                      </div>
                    </div>
                    <span className={`badge ${rental.late_fee > 0 ? 'danger' : 'success'}`}>
                      {rental.late_fee > 0 ? 'Overdue' : 'Active'}
                    </span>
                  </div>
                  <div style={{ color: 'var(--muted)', fontSize: '0.85rem', marginBottom: 12 }}>
                    Due: {new Date(rental.due_date).toLocaleDateString()}
                    {rental.late_fee > 0 && <span style={{ color: 'var(--danger)', marginLeft: 12 }}>Late fee: ${rental.late_fee.toFixed(2)}</span>}
                  </div>
                  {!rental.returned_date && (
                    <button className="button sm" onClick={() => returnItemMutation.mutate(rental.id)} disabled={returnItemMutation.isPending} style={{ width: '100%' }}>
                      Return Item
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>No active rentals</div>
          )}
        </div>
      </div>
    </Layout>
  );
}
