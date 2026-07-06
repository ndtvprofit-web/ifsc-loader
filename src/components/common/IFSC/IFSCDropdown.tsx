import React from 'react';
import styles from './IFSCFinder.module.scss';

const ChevronIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="10.07" height="6.218" viewBox="0 0 10.07 6.218">
    <path id="Path_chevron-right" data-name="Path / chevron-right" d="M0,8.878,3.843,5.035,0,1.183,1.183,0,6.218,5.035,1.183,10.07Z" transform="translate(10.07) rotate(90)" fill="#5D6E77"/>
  </svg>
);

interface IFSCDropdownProps {
  value: string;
  onChange: (value: string) => void;
  options: { id: string | number; name: string }[];
  placeholder: string;
  disabled?: boolean;
  isLoading?: boolean;
}

export default function IFSCDropdown({ value, onChange, options, placeholder, disabled, isLoading }: IFSCDropdownProps) {
  return (
    <div className={styles.dropdownWrapper}>
      <select
        className={styles.select}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        disabled={disabled || isLoading}
      >
        <option value="" disabled>{placeholder}</option>
        {Array.isArray(options) && options.map((opt) => (
          <option key={opt.id} value={opt.id}>
            {opt.name}
          </option>
        ))}
      </select>
      <div className={styles.iconWrapper}>
        <ChevronIcon />
      </div>
    </div>
  );
}
