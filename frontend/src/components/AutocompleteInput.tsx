import React, { useState, useRef, useEffect } from 'react';
import { ChevronDownIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { useDebounce } from '../hooks/useDebounce';
import clsx from 'clsx';

interface AutocompleteOption {
  value: string;
  label: string;
  data?: any;
}

interface AutocompleteInputProps {
  value: string;
  onChange: (value: string, option?: AutocompleteOption) => void;
  onSearch: (query: string) => Promise<AutocompleteOption[]>;
  placeholder?: string;
  disabled?: boolean;
  error?: string;
  label?: string;
  required?: boolean;
  className?: string;
  minSearchLength?: number;
  searchDelay?: number;
}

export const AutocompleteInput: React.FC<AutocompleteInputProps> = ({
  value,
  onChange,
  onSearch,
  placeholder = 'Search...',
  disabled = false,
  error,
  label,
  required = false,
  className,
  minSearchLength = 1,
  searchDelay = 300,
}) => {
  const [inputValue, setInputValue] = useState(value);
  const [options, setOptions] = useState<AutocompleteOption[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  
  const debouncedInputValue = useDebounce(inputValue, searchDelay);

  // Search for options when debounced input changes
  useEffect(() => {
    const searchOptions = async () => {
      if (debouncedInputValue.length >= minSearchLength) {
        setIsLoading(true);
        try {
          const results = await onSearch(debouncedInputValue);
          setOptions(results);
          setIsOpen(true);
          setSelectedIndex(-1);
        } catch (error) {
          console.error('Search error:', error);
          setOptions([]);
        } finally {
          setIsLoading(false);
        }
      } else {
        setOptions([]);
        setIsOpen(false);
      }
    };

    searchOptions();
  }, [debouncedInputValue, minSearchLength, onSearch]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(newValue);
  };

  const handleOptionSelect = (option: AutocompleteOption) => {
    setInputValue(option.label);
    onChange(option.value, option);
    setIsOpen(false);
    setSelectedIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen || options.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setSelectedIndex(prev => (prev < options.length - 1 ? prev + 1 : 0));
        break;
      case 'ArrowUp':
        e.preventDefault();
        setSelectedIndex(prev => (prev > 0 ? prev - 1 : options.length - 1));
        break;
      case 'Enter':
        e.preventDefault();
        if (selectedIndex >= 0) {
          handleOptionSelect(options[selectedIndex]);
        }
        break;
      case 'Escape':
        setIsOpen(false);
        setSelectedIndex(-1);
        break;
    }
  };

  const clearInput = () => {
    setInputValue('');
    onChange('');
    setOptions([]);
    setIsOpen(false);
    inputRef.current?.focus();
  };

  return (
    <div className={clsx('relative', className)} ref={containerRef}>
      {label && (
        <label className="label">
          {label}
          {required && <span className="text-danger-500 ml-1">*</span>}
        </label>
      )}
      
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={async () => {
            // When focusing with empty value, fetch initial list
            if (!inputValue) {
              setIsLoading(true);
              try {
                const results = await onSearch('');
                setOptions(results);
                setIsOpen(true);
              } catch (e) {
                setOptions([]);
              } finally {
                setIsLoading(false);
              }
            } else if (options.length > 0) {
              setIsOpen(true);
            }
          }}
          placeholder={placeholder}
          disabled={disabled}
          className={clsx(
            'input pr-10',
            error && 'input-error',
            disabled && 'opacity-50 cursor-not-allowed'
          )}
        />
        
        <div className="absolute inset-y-0 right-0 flex items-center pr-3 space-x-1">
          {isLoading && (
            <div className="animate-spin h-4 w-4 border-2 border-primary-500 border-t-transparent rounded-full" />
          )}
          
          {inputValue && !disabled && (
            <button
              type="button"
              onClick={clearInput}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          )}
          
          <ChevronDownIcon 
            className={clsx(
              'h-4 w-4 text-gray-400 transition-transform',
              isOpen && 'rotate-180'
            )} 
          />
        </div>
      </div>

      {error && (
        <p className="mt-1 text-sm text-danger-600">{error}</p>
      )}

      {isOpen && options.length > 0 && (
        <ul
          ref={listRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-medium max-h-60 overflow-auto"
        >
          {options.map((option, index) => (
            <li key={option.value}>
              <button
                type="button"
                className={clsx(
                  'w-full px-4 py-3 text-left hover:bg-gray-50 transition-colors border-b border-gray-100 last:border-b-0',
                  selectedIndex === index && 'bg-primary-50 text-primary-700'
                )}
                onClick={() => handleOptionSelect(option)}
                onMouseEnter={() => setSelectedIndex(index)}
              >
                <div className="font-medium text-gray-900">{option.label}</div>
                {option.data?.subtitle && (
                  <div className="text-sm text-gray-500 mt-1">{option.data.subtitle}</div>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}

      {isOpen && options.length === 0 && !isLoading && debouncedInputValue.length >= minSearchLength && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-300 rounded-lg shadow-medium p-4 text-center text-gray-500">
          No results found
        </div>
      )}
    </div>
  );
};

