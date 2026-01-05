import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import { Item } from '../types';
import ItemCard from '../components/ItemCard';
import Layout from '../components/Layout';
import { useState } from 'react';

async function fetchItems(): Promise<Item[]> {
  const { data } = await api.get<Item[]>('/items');
  return data;
}

export default function InventoryPage() {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({ sku: '', name: '', description: '', price: 0, quantity: 0 });
  const [showForm, setShowForm] = useState(false);

  const { data, isLoading } = useQuery({ queryKey: ['items'], queryFn: fetchItems });

  const createMutation = useMutation({
    mutationFn: async () => {
      await api.post('/items', form);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['items'] });
      setForm({ sku: '', name: '', description: '', price: 0, quantity: 0 });
      setShowForm(false);
    },
  });

  return (
    <Layout title="Inventory" subtitle="Manage your products, SKUs, and stock levels">
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="badge info">{data?.length || 0} Products</span>
          <span className="badge warning">
            {data?.filter(i => i.quantity <= 5).length || 0} Low Stock
          </span>
        </div>
        <button className="button" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Product'}
        </button>
      </div>

      {showForm && (
        <div className="card animate-fade-in" style={{ padding: 24, marginBottom: 24 }}>
          <h3 style={{ marginBottom: 20 }}>Add New Product</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>SKU</label>
              <input className="input" placeholder="SKU-001" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Name</label>
              <input className="input" placeholder="Product name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Price</label>
              <input className="input" type="number" step="0.01" placeholder="0.00" value={form.price || ''} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Quantity</label>
              <input className="input" type="number" placeholder="0" value={form.quantity || ''} onChange={(e) => setForm({ ...form, quantity: Number(e.target.value) })} />
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Description</label>
              <input className="input" placeholder="Product description (optional)" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
          </div>
          <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
            <button className="button" onClick={() => createMutation.mutate()} disabled={createMutation.isPending}>
              {createMutation.isPending ? 'Creating...' : 'Create Product'}
            </button>
            <button className="button outline" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
          <div className="animate-pulse">Loading inventory...</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {data?.map((item) => <ItemCard key={item.id} item={item} />)}
          {data?.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
              No products yet. Add your first product above.
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
