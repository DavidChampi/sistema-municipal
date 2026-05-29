import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, User as UserIcon } from 'lucide-react';
import api from '../../api/axios';

interface UserOption {
  id: number;
  first_name: string;
  last_name: string;
  identity_document?: string;
  email: string;
}

interface UserSearchSelectProps {
  value: number | string;
  onChange: (userId: number, userName: string) => void;
  required?: boolean;
}

export default function UserSearchSelect({ value, onChange, required }: UserSearchSelectProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<UserOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedLabel, setSelectedLabel] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // If value is set on mount (edit mode), fetch the user name
  useEffect(() => {
    if (value && !selectedLabel) {
      api.get(`/users/${value}`)
        .then(res => {
          // If API Resources are used, response is usually inside 'data'
          const u = res.data.data || res.data;
          const dniPart = u.identity_document ? ` - DNI: ${u.identity_document}` : '';
          setSelectedLabel(`${u.first_name} ${u.last_name}${dniPart}`);
        })
        .catch(() => {});
    }
  }, [value]);

  const searchUsers = useCallback((searchTerm: string) => {
    if (searchTerm.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    api.get('/users', { params: { search: searchTerm } })
      .then(res => {
        const data = res.data.data || res.data;
        setResults(Array.isArray(data) ? data.slice(0, 8) : []);
      })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setIsOpen(true);

    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => searchUsers(val), 300);
  };

  const handleSelect = (user: UserOption) => {
    const dniPart = user.identity_document ? ` - DNI: ${user.identity_document}` : '';
    const label = `${user.first_name} ${user.last_name}${dniPart}`;
    setSelectedLabel(label);
    setQuery('');
    setIsOpen(false);
    setResults([]);
    onChange(user.id, label);
  };

  const handleClear = () => {
    setSelectedLabel('');
    setQuery('');
    setResults([]);
    onChange('' as any, '');
  };

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      {selectedLabel ? (
        // ── Selected state ──
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '10px 14px',
          background: 'var(--surface)',
          border: '1px solid var(--primary)',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--text-primary)',
        }}>
          <UserIcon size={16} style={{ color: 'var(--primary)', flexShrink: 0 }} />
          <span style={{ flex: 1, fontWeight: 500 }}>{selectedLabel}</span>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>ID: {value}</span>
          <button type="button" onClick={handleClear} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: 'var(--text-muted)', padding: 2, display: 'flex',
          }}>
            <X size={16} />
          </button>
        </div>
      ) : (
        // ── Search input state ──
        <div style={{ position: 'relative' }}>
          <Search size={16} style={{
            position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
            color: 'var(--text-muted)', pointerEvents: 'none',
          }} />
          <input
            className="form-control"
            type="text"
            value={query}
            onChange={handleInputChange}
            onFocus={() => { if (query.length >= 2) setIsOpen(true); }}
            placeholder="Buscar por nombre, DNI o email..."
            style={{ paddingLeft: 36 }}
            required={required && !value}
            autoComplete="off"
          />
        </div>
      )}

      {/* ── Dropdown results ── */}
      {isOpen && (query.length >= 2 || results.length > 0) && (
        <div style={{
          position: 'absolute', top: '100%', left: 0, right: 0,
          marginTop: 4, zIndex: 50,
          background: '#ffffff',
          border: '1px solid var(--border)',
          borderRadius: 'var(--radius-sm)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.15)',
          maxHeight: 240, overflowY: 'auto',
        }}>
          {loading ? (
            <div style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
              Buscando...
            </div>
          ) : results.length === 0 ? (
            <div style={{ padding: '12px 16px', color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center' }}>
              {query.length < 2 ? 'Escribe al menos 2 caracteres...' : 'No se encontraron usuarios'}
            </div>
          ) : (
            results.map(user => (
              <button
                key={user.id}
                type="button"
                onClick={() => handleSelect(user)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 10,
                  width: '100%', padding: '10px 14px',
                  background: 'transparent', border: 'none',
                  cursor: 'pointer', textAlign: 'left',
                  color: 'var(--text-primary)',
                  borderBottom: '1px solid var(--border)',
                  transition: 'background 0.15s ease',
                }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-hover)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <div style={{
                  width: 32, height: 32, borderRadius: '50%',
                  background: 'var(--primary-light)', color: 'var(--primary)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: '0.75rem', flexShrink: 0,
                }}>
                  {user.first_name[0]}{user.last_name[0]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                    {user.first_name} {user.last_name}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', display: 'flex', gap: 8 }}>
                    {user.identity_document && <span>DNI: {user.identity_document}</span>}
                    <span>{user.email}</span>
                  </div>
                </div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', flexShrink: 0 }}>
                  ID: {user.id}
                </span>
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}
