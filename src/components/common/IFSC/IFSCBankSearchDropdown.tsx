'use client';
import React, { useState, useEffect, useRef } from 'react';
import styles from './IFSCFinder.module.scss';
import { useBanks } from '@/lib/hooks/useIFSC';

const ChevronIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="10.07" height="6.218" viewBox="0 0 10.07 6.218">
    <path id="Path_chevron-right" data-name="Path / chevron-right" d="M0,8.878,3.843,5.035,0,1.183,1.183,0,6.218,5.035,1.183,10.07Z" transform="translate(10.07) rotate(90)" fill="#5D6E77"/>
  </svg>
);

interface IFSCBankSearchDropdownProps {
  value: string; // The slug
  onChange: (value: string) => void;
  placeholder: string;
  initialName?: string | null;
}

export default function IFSCBankSearchDropdown({ value, onChange, placeholder, initialName }: IFSCBankSearchDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState(initialName || '');
  const [debouncedTerm, setDebouncedTerm] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  // We no longer aggressively clear searchTerm if !value because it clears the input while typing.

  useEffect(() => {
    // Only fetch from DB if typed 3 or more characters
    const timer = setTimeout(() => {
      if (searchTerm.trim().length >= 3) {
        setDebouncedTerm(searchTerm.trim());
      } else {
        // If they cleared the input or < 3 chars, fetch all banks again (empty query)
        setDebouncedTerm('');
      }
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data: banks, isLoading } = useBanks(debouncedTerm);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        // On blur, if they haven't selected a valid bank, keep the search text but don't force a valid match
        // Validation is handled upstream (submit button is disabled)
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const hasSetInitialName = useRef(false);

  useEffect(() => {
    if (initialName && !hasSetInitialName.current) {
      setSearchTerm(initialName);
      hasSetInitialName.current = true;
    }
  }, [initialName]);

  const handleSelect = (slug: string, name: string) => {
    setSearchTerm(name);
    onChange(slug);
    setIsOpen(false);
  };

  return (
    <div className={styles.dropdownWrapper} ref={wrapperRef}>
      <input
        type="text"
        className={`${styles.select} ${styles.searchInput}`}
        value={searchTerm}
        onChange={(e) => {
          setSearchTerm(e.target.value);
          setIsOpen(true);
          // If they type, clear the underlying slug value so they must re-select
          if (value) {
            onChange('');
          }
        }}
        onFocus={() => setIsOpen(true)}
        placeholder={placeholder}
      />
      <div className={styles.iconWrapper} style={{ pointerEvents: 'none' }}>
        <ChevronIcon />
      </div>

      {isOpen && (
        <div className={styles.dropdownList}>
          {isLoading && <div className={styles.dropdownItem}>Searching...</div>}
          {!isLoading && banks && banks.length === 0 && (
            <div className={styles.dropdownItem}>No banks found</div>
          )}
          {!isLoading && banks && banks.map(bank => (
            <div
              key={bank.slug}
              className={styles.dropdownItem}
              onClick={() => handleSelect(bank.slug, bank.name)}
            >
              {bank.name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
