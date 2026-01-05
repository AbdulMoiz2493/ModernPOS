import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import { Item } from '../types';
import { useState } from 'react';
import CustomSelect from '../components/CustomSelect';
import Layout from '../components/Layout';

interface SaleItem {
  item_id: string;
  quantity: number;
  price: number;
  name: string;
}

interface SaleListItem {
  id: string;
  total: number;
  tax: number;
  discount: number;
  created_at: string;
  items: number;
}

interface SaleDetail {
  id: string;
  total: number;
  tax: number;
  discount: number;
  created_at: string;
  items: Array<{
    item_id: string;
    item_name: string;
    quantity: number;
    unit_price: number;
    line_total: number;
  }>;
}

async function fetchItems(): Promise<Item[]> {
  const { data } = await api.get<Item[]>('/items');
  return data;
}

async function fetchSales(): Promise<SaleListItem[]> {
  const { data } = await api.get<SaleListItem[]>('/sales');
  return data;
}

async function fetchSaleDetails(saleId: string): Promise<SaleDetail> {
  const { data } = await api.get<SaleDetail>(`/sales/${saleId}`);
  return data;
}

export default function SalesPage() {
  const queryClient = useQueryClient();
  const [cartItems, setCartItems] = useState<SaleItem[]>([]);
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [quantity, setQuantity] = useState(1);
  const [couponCode, setCouponCode] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState<'new' | 'history'>('new');
  const [expandedSaleId, setExpandedSaleId] = useState<string | null>(null);

  const { data: items, isLoading } = useQuery({ queryKey: ['items'], queryFn: fetchItems });
  const { data: sales, isLoading: salesLoading } = useQuery({ queryKey: ['sales'], queryFn: fetchSales });
  const { data: saleDetails } = useQuery({ 
    queryKey: ['sale', expandedSaleId], 
    queryFn: () => fetchSaleDetails(expandedSaleId!),
    enabled: !!expandedSaleId
  });

  const processSaleMutation = useMutation({
    mutationFn: async () => {
      if (cartItems.length === 0) throw new Error('Cart is empty');
      await api.post('/sales', {
        items: cartItems.map(ci => ({ item_id: ci.item_id, quantity: ci.quantity })),
        coupon_code: couponCode || undefined,
      });
    },
    onSuccess: () => {
      setCartItems([]);
      setCouponCode('');
      setError('');
      queryClient.invalidateQueries({ queryKey: ['items'] });
    },
    onError: () => setError('Failed to process sale'),
  });

  const addToCart = () => {
    if (!selectedItemId) return setError('Please select an item');
    const item = items?.find(i => i.id === selectedItemId);
    if (!item) return;
    if (quantity > item.quantity) return setError('Insufficient quantity');

    const existing = cartItems.find(ci => ci.item_id === selectedItemId);
    if (existing) {
      setCartItems(cartItems.map(ci => ci.item_id === selectedItemId ? { ...ci, quantity: ci.quantity + quantity } : ci));
    } else {
      setCartItems([...cartItems, { item_id: selectedItemId, quantity, price: item.price, name: item.name }]);
    }
    setQuantity(1);
    setSelectedItemId('');
    setError('');
  };

  const removeFromCart = (itemId: string) => setCartItems(cartItems.filter(ci => ci.item_id !== itemId));
  const calculateTotal = () => cartItems.reduce((total, ci) => total + (ci.price * ci.quantity), 0);

  return (
    <Layout title="Sales" subtitle="Process customer transactions">
      {/* Tabs */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <button
          onClick={() => setActiveTab('new')}
          style={{
            padding: '12px 24px',
            borderRadius: 12,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 600,
            background: activeTab === 'new' ? 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)' : 'var(--input-bg)',
            color: activeTab === 'new' ? '#fff' : 'var(--text-secondary)',
            transition: 'all 0.2s'
          }}
        >
          💳 New Sale
        </button>
        <button
          onClick={() => setActiveTab('history')}
          style={{
            padding: '12px 24px',
            borderRadius: 12,
            border: 'none',
            cursor: 'pointer',
            fontWeight: 600,
            background: activeTab === 'history' ? 'linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%)' : 'var(--input-bg)',
            color: activeTab === 'history' ? '#fff' : 'var(--text-secondary)',
            transition: 'all 0.2s'
          }}
        >
          📋 Purchase History
        </button>
      </div>

      {activeTab === 'new' ? (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 400px', gap: 24 }}>
        {/* Product Selection */}
        <div className="card" style={{ padding: 24 }}>
          <h3 style={{ marginBottom: 20 }}>Select Products</h3>
          {isLoading ? (
            <div className="animate-pulse" style={{ color: 'var(--muted)' }}>Loading products...</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <CustomSelect
                value={selectedItemId}
                onChange={(val) => setSelectedItemId(val as string)}
                options={items?.map(item => ({
                  value: item.id,
                  label: `${item.name} — $${item.price.toFixed(2)} (${item.quantity} in stock)`
                })) || []}
                placeholder="Choose a product..."
              />
              <div style={{ display: 'flex', gap: 12 }}>
                <input 
                  className="input" 
                  type="number" 
                  min="1" 
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  style={{ width: 100 }}
                />
                <button className="button" onClick={addToCart} style={{ flex: 1 }}>
                  Add to Cart
                </button>
              </div>
              {error && <div style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>{error}</div>}
            </div>
          )}

          {/* Quick Add Grid */}
          <div style={{ marginTop: 32 }}>
            <h4 style={{ color: 'var(--text-secondary)', marginBottom: 16, fontSize: '0.9rem' }}>Quick Add</h4>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
              {items?.slice(0, 8).map(item => (
                <button
                  key={item.id}
                  onClick={() => {
                    setSelectedItemId(item.id);
                    setQuantity(1);
                  }}
                  style={{
                    padding: 16,
                    background: selectedItemId === item.id ? 'rgba(6, 182, 212, 0.15)' : 'var(--input-bg)',
                    border: selectedItemId === item.id ? '2px solid var(--primary)' : '2px solid var(--border)',
                    borderRadius: 12,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s'
                  }}
                >
                  <div style={{ fontWeight: 600, color: 'var(--text)', fontSize: '0.9rem', marginBottom: 4 }}>{item.name}</div>
                  <div style={{ color: 'var(--primary)', fontWeight: 700 }}>${item.price.toFixed(2)}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cart */}
        <div className="card card-glow" style={{ padding: 24, display: 'flex', flexDirection: 'column' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ margin: 0 }}>Cart</h3>
            <span className="badge info">{cartItems.length} items</span>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', marginBottom: 20 }}>
            {cartItems.length === 0 ? (
              <div style={{ textAlign: 'center', padding: 40, color: 'var(--muted)' }}>
                Cart is empty
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {cartItems.map((ci) => (
                  <div key={ci.item_id} className="animate-fade-in" style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    padding: 16,
                    background: 'var(--input-bg)',
                    borderRadius: 12
                  }}>
                    <div>
                      <div style={{ fontWeight: 600 }}>{ci.name}</div>
                      <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                        {ci.quantity} × ${ci.price.toFixed(2)}
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                        ${(ci.quantity * ci.price).toFixed(2)}
                      </span>
                      <button 
                        onClick={() => removeFromCart(ci.item_id)}
                        style={{
                          background: 'rgba(244, 63, 94, 0.1)',
                          border: 'none',
                          color: 'var(--danger)',
                          padding: '6px 10px',
                          borderRadius: 6,
                          cursor: 'pointer',
                          fontSize: '0.85rem'
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 20 }}>
            <input 
              className="input" 
              placeholder="Coupon code (optional)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              style={{ marginBottom: 16 }}
            />
            <div style={{ 
              display: 'flex', 
              justifyContent: 'space-between', 
              alignItems: 'center',
              marginBottom: 16
            }}>
              <span style={{ color: 'var(--text-secondary)' }}>Total</span>
              <span style={{ 
                fontSize: '1.75rem', 
                fontWeight: 700,
                background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}>
                ${calculateTotal().toFixed(2)}
              </span>
            </div>
            <button 
              className="button" 
              onClick={() => processSaleMutation.mutate()}
              style={{ width: '100%', padding: '16px 24px' }}
              disabled={cartItems.length === 0 || processSaleMutation.isPending}
            >
              {processSaleMutation.isPending ? 'Processing...' : 'Complete Sale →'}
            </button>
          </div>
        </div>
      </div>
      ) : (
        /* Purchase History Tab */
        <div className="card" style={{ padding: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
            <h3 style={{ margin: 0 }}>Purchase History</h3>
            <span className="badge info">{sales?.length || 0} transactions</span>
          </div>

          {salesLoading ? (
            <div className="animate-pulse" style={{ color: 'var(--muted)', textAlign: 'center', padding: 40 }}>Loading...</div>
          ) : sales && sales.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {sales.map(sale => (
                <div key={sale.id} className="animate-fade-in" style={{ 
                  background: 'var(--input-bg)', 
                  borderRadius: 12,
                  border: expandedSaleId === sale.id ? '2px solid var(--primary)' : '2px solid var(--border)',
                  overflow: 'hidden'
                }}>
                  <div 
                    onClick={() => setExpandedSaleId(expandedSaleId === sale.id ? null : sale.id)}
                    style={{ 
                      padding: 20, 
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
                        <span style={{ fontWeight: 700, color: 'var(--primary)' }}>
                          ${sale.total.toFixed(2)}
                        </span>
                        <span className="badge info">{sale.items} items</span>
                      </div>
                      <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                        {new Date(sale.created_at).toLocaleString()}
                      </div>
                      <div style={{ 
                        fontFamily: 'monospace', 
                        fontSize: '0.75rem', 
                        color: 'var(--text-secondary)',
                        background: 'var(--card)',
                        padding: '4px 8px',
                        borderRadius: 4,
                        marginTop: 8,
                        display: 'inline-block'
                      }}>
                        Sale ID: {sale.id}
                      </div>
                    </div>
                    <span style={{ 
                      color: 'var(--muted)', 
                      transform: expandedSaleId === sale.id ? 'rotate(180deg)' : 'rotate(0)',
                      transition: 'transform 0.2s'
                    }}>
                      ▼
                    </span>
                  </div>

                  {expandedSaleId === sale.id && saleDetails && (
                    <div style={{ 
                      padding: '0 20px 20px 20px',
                      borderTop: '1px solid var(--border)'
                    }}>
                      <div style={{ paddingTop: 16 }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 12 }}>
                          Items in this purchase:
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                          {saleDetails.items?.map((item, idx) => (
                            <div key={idx} style={{ 
                              display: 'flex', 
                              justifyContent: 'space-between', 
                              alignItems: 'center',
                              padding: 12,
                              background: 'var(--card)',
                              borderRadius: 8
                            }}>
                              <div>
                                <div style={{ fontWeight: 600 }}>{item.item_name}</div>
                                <div style={{ 
                                  fontFamily: 'monospace', 
                                  fontSize: '0.75rem', 
                                  color: 'var(--primary)',
                                  marginTop: 4
                                }}>
                                  Item ID: {item.item_id}
                                </div>
                                <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>
                                  {item.quantity} × ${item.unit_price.toFixed(2)}
                                </div>
                              </div>
                              <div style={{ textAlign: 'right' }}>
                                <div style={{ fontWeight: 700, color: 'var(--primary)' }}>
                                  ${item.line_total.toFixed(2)}
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    navigator.clipboard.writeText(`Item ID: ${item.item_id}\nSale ID: ${sale.id}`);
                                    alert('IDs copied to clipboard! Go to Returns page to process return.');
                                  }}
                                  className="button sm ghost"
                                  style={{ marginTop: 8, fontSize: '0.75rem' }}
                                >
                                  📋 Copy for Return
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                        {saleDetails.tax > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, color: 'var(--muted)', fontSize: '0.85rem' }}>
                            <span>Tax:</span>
                            <span>${saleDetails.tax.toFixed(2)}</span>
                          </div>
                        )}
                        {saleDetails.discount > 0 && (
                          <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--accent)', fontSize: '0.85rem' }}>
                            <span>Discount:</span>
                            <span>-${saleDetails.discount.toFixed(2)}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
              No purchases yet. Complete a sale to see it here.
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
