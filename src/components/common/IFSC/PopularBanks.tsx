import React from 'react';
import styles from './PopularBanks.module.scss';
import Link from 'next/link';
import { toIFSCSlug } from '@/lib/utils/ifscSlug';

const banks = [
  { name: 'ICICI Bank', fullName: 'ICICI Bank' },
  { name: 'Axis Bank', fullName: 'Axis Bank' },
  { name: 'HDFC Bank', fullName: 'HDFC Bank' },
  { name: 'SBI Bank', fullName: 'State Bank of India' },
  { name: 'Kotak Bank', fullName: 'Kotak Mahindra Bank' },
  { name: 'Yes Bank', fullName: 'Yes Bank' },
  { name: 'PNB Bank', fullName: 'Punjab National Bank' },
  { name: 'BOB Bank', fullName: 'Bank of Baroda' },
  { name: 'Canara Bank', fullName: 'Canara Bank' },
  { name: 'IDFC Bank', fullName: 'IDFC FIRST Bank' },
  { name: 'IndusInd Bank', fullName: 'Indusind Bank' },
  { name: 'Union Bank', fullName: 'Union Bank of India' },
];

const PopularBanks = () => {
  return (
    <div className={styles.mainBlock}>
      <div className={styles.textContainer}>
        <h2 className={styles.title}>Popular Banks IFSC Code</h2>
        <p className={styles.subtitle}>In India</p>
      </div>
      
      <div className={styles.banksGrid}>
        {banks.map((bank, index) => (
          <div className={styles.bankItem} key={index}>
            <Link href={`/banking/ifsc-code/${toIFSCSlug(bank.fullName)}`} className={styles.bankCircle}>
              <div className={styles.logo} />
            </Link>
            <Link href={`/banking/ifsc-code/${toIFSCSlug(bank.fullName)}`} className={styles.bankNameLink}>
              <span className={styles.bankName}>{bank.name}</span>
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PopularBanks;
