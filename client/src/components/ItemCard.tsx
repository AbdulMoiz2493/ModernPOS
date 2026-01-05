import api from '../api/client';
import { Item } from '../types';
import { useMutation, useQueryClient } from '@tanstack/react-query';

export default function ItemCard({ item }: { item: Item }) {
  const queryClient = useQueryClient();

  const deleteMutation = useMutation({
    mutationFn: async () => api.delete(`/items/${item.id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['items'] }),
  });

  const isLowStock = item.quantity <= 5;

  return (
    <div 
      className="card animate-fade-in" 
      style={{ 
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 16
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.1rem' }}>{item.name}</h3>
          <span style={{ 
            color: 'var(--muted)', 
            fontSize: '0.85rem',
            fontFamily: 'monospace',
            background: 'var(--input-bg)',
            padding: '2px 8px',
            borderRadius: 4,
            display: 'inline-block',
            marginTop: 4
          }}>
            {item.sku}
          </span>
        </div>
        <span className={`badge ${isLowStock ? 'warning' : 'success'}`}>
          {isLowStock ? 'Low Stock' : 'In Stock'}
        </span>
      </div>

      {item.description && (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', margin: 0, lineHeight: 1.5 }}>
          {item.description}
        </p>
      )}

      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        paddingTop: 12,
        borderTop: '1px solid var(--border)'
      }}>
        <div>
          <div style={{ 
            fontSize: '1.5rem', 
            fontWeight: 700,
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            ${item.price.toFixed(2)}
          </div>
          <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
            {item.quantity} units
          </div>
        </div>
        <button 
          className="button danger sm" 
          onClick={() => deleteMutation.mutate()}
          disabled={deleteMutation.isPending}
        >
          {deleteMutation.isPending ? '...' : 'Delete'}
        </button>
      </div>
    </div>
  );
}
