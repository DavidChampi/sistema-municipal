import { useState, useEffect, useRef, useCallback } from 'react';
import { Search, X, Dog } from 'lucide-react';
import api from '../../api/axios';

interface AnimalBasic {
  id: number;
  name: string;
  municipal_code?: string;
  species?: { id: number; name: string };
  breed?: { id: number; name: string } | null;
}

interface AnimalSearchSelectProps {
  onSelect: (animal: AnimalBasic | null) => void;
  selectedAnimal?: AnimalBasic | null;
}

export default function AnimalSearchSelect({ onSelect, selectedAnimal }: AnimalSearchSelectProps) {
  const [query, setQuery] = useState(selectedAnimal?.name || '');
  const [results, setResults] = useState<AnimalBasic[]>([]);
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const debounce = useRef<number | undefined>(undefined);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedAnimal) {
      setQuery(selectedAnimal.name);
    }
  }, [selectedAnimal]);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const search = useCallback((q: string) => {
    if (q.length < 2) { setResults([]); return; }
    setLoading(true);
    api.get('/animals', { params: { search: q, per_page: 8 } })
      .then(res => setResults(res.data.data || []))
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    setOpen(true);
    clearTimeout(debounce.current);
    debounce.current = window.setTimeout(() => search(val), 300);
  };

  const handleSelect = (animal: AnimalBasic) => {
    onSelect(animal);
    setQuery(animal.name);
    setResults([]);
    setOpen(false);
  };

  return (
    <div ref={wrapperRef} className="relative w-full">
      <div className="relative">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
        <input
          className="w-full pl-10 pr-10 py-2.5 border border-slate-200 rounded-xl bg-slate-50 text-slate-900 font-bold focus:outline-none focus:bg-white focus:ring-4 focus:ring-[var(--moss-light)]/10 focus:border-[var(--moss-light)] transition-all"
          type="text"
          value={query}
          onChange={handleChange}
          onFocus={() => { if (query.length >= 2) setOpen(true); }}
          placeholder="Buscar por nombre, código o DNI del dueño..."
          autoComplete="off"
        />
        {query && (
          <button type="button" onClick={() => { setQuery(''); setResults([]); onSelect(null); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-rose-500 transition-colors">
            <X size={16} />
          </button>
        )}
      </div>
      {open && (results.length > 0 || loading) && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white border border-slate-200 rounded-xl shadow-xl max-h-64 overflow-y-auto">
          {loading ? (
            <div className="p-4 text-center text-sm text-slate-500 font-bold">Buscando en registros...</div>
          ) : results.map(animal => (
            <button key={animal.id} type="button" onClick={() => handleSelect(animal)}
              className="w-full px-4 py-3 flex items-center gap-3 hover:bg-slate-50 border-b border-slate-50 last:border-0 transition-colors text-left group"
            >
              <div className="w-10 h-10 rounded-xl bg-[#F0F0EB] flex items-center justify-center text-[var(--moss-light)] shrink-0 shadow-sm group-hover:bg-[var(--moss)] group-hover:text-white transition-colors">
                <Dog size={18} />
              </div>
              <div>
                <div className="font-extrabold text-[#1A1C1E] text-sm group-hover:text-[var(--moss)] transition-colors">{animal.name}</div>
                <div className="text-xs text-slate-500 font-medium mt-0.5">
                  <span className="font-mono text-[10px] font-bold bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 mr-1">{animal.municipal_code}</span> 
                  • {animal.species?.name}
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
