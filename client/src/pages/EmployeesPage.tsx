import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import { useState } from 'react';
import Layout from '../components/Layout';

interface Employee {
  id: string;
  email: string;
  name: string;
  role: string;
  is_active: boolean;
  created_at: string;
}

async function fetchEmployees(): Promise<Employee[]> {
  const { data } = await api.get<Employee[]>('/employees');
  return data;
}

export default function EmployeesPage() {
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('CASHIER');
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);

  const { data: employees, isLoading } = useQuery({ queryKey: ['employees'], queryFn: fetchEmployees });

  const createEmployeeMutation = useMutation({
    mutationFn: async () => {
      if (!email || !name || !password) throw new Error('Please fill all fields');
      await api.post('/employees', { email, name, password, role });
    },
    onSuccess: () => {
      setEmail('');
      setName('');
      setPassword('');
      setRole('CASHIER');
      setError('');
      setShowForm(false);
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
    onError: (err: Error) => setError(err.message || 'Failed to add employee'),
  });

  const deleteEmployeeMutation = useMutation({
    mutationFn: async (employeeId: string) => { await api.delete(`/employees/${employeeId}`); },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['employees'] }),
  });

  const getRoleBadge = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'danger';
      case 'MANAGER': return 'warning';
      default: return 'info';
    }
  };

  return (
    <Layout title="Team" subtitle="Manage employees and access roles">
      <div style={{ marginBottom: 24, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          <span className="badge info">{employees?.length || 0} Members</span>
          <span className="badge success">{employees?.filter(e => e.is_active).length || 0} Active</span>
        </div>
        <button className="button" onClick={() => setShowForm(!showForm)}>
          {showForm ? '✕ Cancel' : '+ Add Employee'}
        </button>
      </div>

      {showForm && (
        <div className="card animate-fade-in" style={{ padding: 24, marginBottom: 24 }}>
          <h3 style={{ marginBottom: 20 }}>Add New Employee</h3>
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
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Email</label>
              <input className="input" type="email" placeholder="employee@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Full Name</label>
              <input className="input" placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Password</label>
              <input className="input" type="password" placeholder="Secure password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: 8, color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Role</label>
              <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="CASHIER">Cashier</option>
                <option value="MANAGER">Manager</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>
          <div style={{ marginTop: 20, display: 'flex', gap: 12 }}>
            <button className="button" onClick={() => createEmployeeMutation.mutate()} disabled={createEmployeeMutation.isPending}>
              {createEmployeeMutation.isPending ? 'Adding...' : 'Add Employee'}
            </button>
            <button className="button outline" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {isLoading ? (
        <div style={{ textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
          <div className="animate-pulse">Loading team...</div>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 20 }}>
          {employees?.map((emp) => (
            <div key={emp.id} className="card animate-fade-in" style={{ padding: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 48,
                    height: 48,
                    borderRadius: '50%',
                    background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    color: '#fff'
                  }}>
                    {emp.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{emp.name}</div>
                    <div style={{ color: 'var(--muted)', fontSize: '0.85rem' }}>{emp.email}</div>
                  </div>
                </div>
                <span className={`badge ${getRoleBadge(emp.role)}`}>{emp.role}</span>
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTop: '1px solid var(--border)' }}>
                <span style={{ color: emp.is_active ? 'var(--accent)' : 'var(--danger)', fontSize: '0.85rem', fontWeight: 500 }}>
                  {emp.is_active ? '● Active' : '○ Inactive'}
                </span>
                <button className="button danger sm" onClick={() => deleteEmployeeMutation.mutate(emp.id)} disabled={deleteEmployeeMutation.isPending}>
                  Remove
                </button>
              </div>
            </div>
          ))}
          {employees?.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 60, color: 'var(--muted)' }}>
              No employees yet. Add your first team member above.
            </div>
          )}
        </div>
      )}
    </Layout>
  );
}
