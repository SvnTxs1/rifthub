'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { ChevronDown } from 'lucide-react';

export interface FilterOption {
  label: string;
  value: string;
}

export interface FilterConfig {
  paramName: string;
  label: string;
  options: FilterOption[];
}

interface FilterBarProps {
  filters: FilterConfig[];
}

export function FilterBar({ filters }: FilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const handleChange = (paramName: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set(paramName, value);
    } else {
      params.delete(paramName);
    }
    params.delete('page');
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      {filters.map((filter) => {
        const currentValue = searchParams.get(filter.paramName) || '';
        return (
          <div key={filter.paramName} className="relative">
            <select
              value={currentValue}
              onChange={(e) => handleChange(filter.paramName, e.target.value)}
              className="appearance-none rounded-xl border border-white/[0.08] bg-white/[0.03] py-2 pl-3 pr-8 text-sm text-white/70 focus:outline-none focus:ring-1 focus:ring-indigo-500/50 transition cursor-pointer hover:bg-white/[0.05]"
            >
              <option value="">{filter.label}</option>
              {filter.options.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-white/40 pointer-events-none" />
          </div>
        );
      })}
    </div>
  );
}
