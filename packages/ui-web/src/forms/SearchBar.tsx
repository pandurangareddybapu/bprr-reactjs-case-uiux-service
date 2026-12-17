import { debounce } from '@cm/shared-utils';
import { IconButton, InputAdornment, TextField } from '@mui/material';
import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';

export interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label?: string;
  /** Debounce before emitting (prevents a request per keystroke). */
  debounceMs?: number;
  autoFocus?: boolean;
  clearLabel?: string;
  size?: 'small' | 'medium';
}

export function SearchBar({
  value,
  onChange,
  placeholder,
  label,
  debounceMs = 300,
  autoFocus,
  clearLabel = 'Clear',
  size = 'small',
}: SearchBarProps) {
  const [draft, setDraft] = useState(value);
  const emit = useMemo(() => debounce(onChange, debounceMs), [onChange, debounceMs]);
  useEffect(() => setDraft(value), [value]);
  useEffect(() => () => emit.cancel(), [emit]);

  return (
    <TextField
      type="search"
      size={size}
      value={draft}
      autoFocus={autoFocus}
      placeholder={placeholder}
      onChange={(e) => {
        setDraft(e.target.value);
        emit(e.target.value);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter') emit.flush();
        if (e.key === 'Escape' && draft) {
          setDraft('');
          emit.cancel();
          onChange('');
        }
      }}
      slotProps={{
        htmlInput: { 'aria-label': label ?? placeholder },
        input: {
          startAdornment: (
            <InputAdornment position="start">
              <Search size={18} aria-hidden />
            </InputAdornment>
          ),
          endAdornment: draft ? (
            <InputAdornment position="end">
              <IconButton
                size="small"
                aria-label={clearLabel}
                onClick={() => {
                  setDraft('');
                  emit.cancel();
                  onChange('');
                }}
              >
                <X size={16} />
              </IconButton>
            </InputAdornment>
          ) : undefined,
        },
      }}
    />
  );
}
