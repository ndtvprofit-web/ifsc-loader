'use client';

import React from 'react';
import styles from './BankBranchesSection.module.scss';
import { useBranches } from '@/lib/hooks/useIFSC';
import { toIFSCSlug } from '@/lib/utils/ifscSlug';
import Link from 'next/link';

const ChevronRight = () => (
  <svg width="5" height="8" viewBox="0 0 5 8" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 1L4 4L1 7" stroke="#7A8B94" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

interface BankBranchesSectionProps {
  bankName?: string;
  stateName?: string;
  districtName?: string;
}

const BankBranchesSection = ({ bankName, stateName, districtName }: BankBranchesSectionProps) => {
  const bankSlug = bankName ? toIFSCSlug(bankName) : null;
  const stateSlug = stateName ? toIFSCSlug(stateName) : null;
  const districtSlug = districtName ? toIFSCSlug(districtName) : null;

  const { data: branches, isLoading } = useBranches(bankSlug, stateSlug, districtSlug);

  const displayTitle = `More ${bankName || 'State Bank Of India'} Branches in ${districtName || 'Mumbai'}, ${stateName || 'Maharashtra'}`;

  const displayBranches = branches || [];

  return (
    <div className={styles.mainBlock}>
      <h2 className={styles.title}>
        {displayTitle}
      </h2>

      <div className={styles.gridContainer}>
        <div className={styles.branchesGrid}>
          {displayBranches.map((branch, index) => (
            <Link 
              href={`/banking/ifsc-code/${bankSlug}/${stateSlug}/${districtSlug}/${branch.ifsc.toLowerCase()}`}
              key={branch.ifsc || index} 
              className={styles.branchItem}
            >
              <span className={styles.branchName}>{branch.branch_name}</span>
              <div className={styles.chevronWrapper}>
                <ChevronRight />
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BankBranchesSection;
