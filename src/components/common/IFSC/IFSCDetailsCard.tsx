'use client';

import React from 'react';
import styles from './IFSCDetailsCard.module.scss';
import { useIFSCDetails } from '@/lib/hooks/useIFSC';
import Link from 'next/link';
import { toIFSCSlug } from '@/lib/utils/ifscSlug';

interface IFSCDetailsCardProps {
  ifscCode?: string;
}

const IFSCDetailsCard = ({ ifscCode }: IFSCDetailsCardProps) => {
  const { data: ifscDetails, isLoading } = useIFSCDetails(ifscCode || null);
  
  if (isLoading || !ifscDetails) {
    return (
      <div className={styles.mainCard}>
        <div className={styles.detailsBox} style={{ minHeight: '300px' }}>Loading...</div>
      </div>
    );
  }

  // Ensure we don't crash if it's an error response
  if ('error' in ifscDetails) {
    return (
      <div className={styles.mainCard}>
        <div className={styles.detailsBox}>{ifscDetails.error as string}</div>
      </div>
    );
  }

  const details = [
    { label: 'Bank', value: ifscDetails.bank_name },
    { label: 'IFSC Code', value: ifscDetails.ifsc },
    { label: 'MICR Code', value: ifscDetails.micr || 'NA' },
    { label: 'Branch Code', value: ifscDetails.ifsc.slice(-6) }, // Usually last 6 characters
    { label: 'Branch', value: ifscDetails.branch_name },
    { label: 'City', value: ifscDetails.city },
    { label: 'District', value: ifscDetails.district_name },
    { label: 'State', value: ifscDetails.state_name },
    { label: 'Address', value: ifscDetails.address },
    { label: 'RTGS', value: ifscDetails.rtgs ? 'Yes' : 'NA' },
    { label: 'Contact', value: ifscDetails.contact || 'NA' },
  ];

  return (
    <div className={styles.mainCard}>
      <h1 className={styles.title}>
        IFSC code for {ifscDetails.bank_name}, {ifscDetails.branch_name}, {ifscDetails.city}, {ifscDetails.state_name}
      </h1>

      <div className={styles.detailsBox}>
        {details.map((item, index) => (
          <div key={index} className={styles.row}>
            <span className={styles.label}>{item.label}</span>
            <span className={styles.value}>{item.value}</span>
          </div>
        ))}
      </div>

      <Link href="/banking/ifsc-code" className={styles.searchAnother} style={{ display: 'block', textDecoration: 'none' }}>
        Search Another IFSC Code &gt;
      </Link>
    </div>
  );
};

export default IFSCDetailsCard;
