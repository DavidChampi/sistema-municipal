import { useState, useEffect } from 'react';
import { Search, X } from 'lucide-react';
import { useDebounce } from '../hooks/useDebounce';

interface SearchInputProps {
  placeholder?: string;
  onSearch: (value: string) => void;
  delay?: number;
}

export default function SearchInput({ placeholder = 'Buscar...', onSearch, delay = 400 }: SearchInputProps) {
  const [value, setValue] = useState('');
  const debouncedValue = useDebounce(value, delay);

  useEffect(() => {
    onSearch(debouncedValue);
  }, [debouncedValue, onSearch]);

  return (
    <div className="relative flex items-center w-full h-11 bg-white/70 backdrop-blur-md border border-slate-200/80 rounded-xl shadow-sm focus-within:ring-2 focus-within:ring-[#3484A5]/25 focus-within:border-[#3484A5]/40 transition-all hover:bg-white group">
      <Search size={16} className="absolute left-3.5 text-slate-400 group-focus-within:text-[#3484A5] transition-colors" />
      <input
        type="text"
        className="w-full h-full pl-10 pr-10 bg-transparent text-[13px] text-slate-700 font-medium placeholder:text-slate-400 outline-none rounded-xl"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      {value && (
        <button 
          className="absolute right-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100/80 p-1.5 rounded-full transition-colors flex items-center justify-center" 
          onClick={() => setValue('')} 
          title="Limpiar"
        >
          <X size={14} />
        </button>
      )}
    </div>
  );
}
