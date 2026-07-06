'use client';

import React from 'react';
import styles from './SelectState.module.scss';
import { useStates } from '@/lib/hooks/useIFSC';
import { toIFSCSlug } from '@/lib/utils/ifscSlug';
import Link from 'next/link';

const ChevronRight = () => (
  <svg width="5" height="8" viewBox="0 0 5 8" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 1L4 4L1 7" stroke="#7A8B94" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const HARDCODED_STATES = [
  "Andaman & Nicobar", "Assam", "Bihar",
  "Chandigarh", "Chhattisgarh", "Dadra & Nagar Haveli",
  "Daman & Diu", "Delhi", "Goa",
  "Gujarat", "Haryana", "Himachal Pradesh",
  "Jammu & Kashmir", "Jharkhand", "Kerala",
  "Karnataka", "Lakshadweep", "Maharashtra",
  "Manipur", "Meghayala", "Mizoram",
  "Nagaland", "Odisha", "Puducherry",
  "Punjab", "Rajasthan", "Sikkim"
];

interface SelectStateProps {
  title?: string;
  bankName?: string;
}

export default function SelectState({ title, bankName }: SelectStateProps) {
  const bankSlug = bankName ? toIFSCSlug(bankName) : null;
  const { data: states, isLoading } = useStates(bankSlug);

  const displayTitle = title || `Select State for ${bankName || 'Axis Bank'} IFSC Code`;

  // Slice to max 27 items (3 columns x 9 rows) as prescribed
  const displayStates = (states || []).slice(0, 27);

  return (
    <div className={styles.mainBlock}>
      <h2 className={styles.title}>
        {displayTitle}
      </h2>

      <div className={styles.gridContainer}>
        <div className={styles.statesGrid}>
          {displayStates.map((state, index) => (
            <Link 
              href={`/banking/ifsc-code/${bankSlug}/${state.slug}`} 
              key={state.id || index} 
              className={styles.stateItem}
            >
              <span className={styles.stateName}>{state.name}</span>
              <ChevronRight />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
