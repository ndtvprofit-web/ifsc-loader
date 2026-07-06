'use client';

import React from 'react';
import styles from './IFSC.module.scss';
import { IFSC_COPY } from '@/lib/constants/ifsc';
import IFSCFinder from '@/components/common/IFSC/IFSCFinder';
import PopularBanks from '@/components/common/IFSC/PopularBanks';
import DifferenceBlock from '@/components/common/IFSC/DifferenceBlock';
import FAQsBlock from '@/components/common/IFSC/FAQsBlock';
import { useBanks } from '@/lib/hooks/useIFSC';
import { toIFSCSlug } from '@/lib/utils/ifscSlug';
import Link from 'next/link';

const ChevronRightIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="5.169" height="8.371" viewBox="0 0 5.169 8.371">
    <path id="Path_chevron-right" data-name="Path / chevron-right" d="M8.59,13.38l3.195-3.195L8.59,6.984,9.574,6l4.185,4.185L9.574,14.371Z" transform="translate(-8.59 -6)" fill="#5c6f77"/>
  </svg>
);

const POPULAR_BANKS_ORDER = [
  "state bank of india", "hdfc bank", "icici bank", "axis bank", "punjab national bank",
  "bank of baroda", "canara bank", "union bank of india", "bank of india", "indian bank",
  "central bank of india", "indian overseas bank", "uco bank", "bank of maharashtra",
  "punjab and sind bank", "kotak mahindra bank", "indusind bank", "yes bank", "idfc first bank",
  "federal bank", "south indian bank", "karur vysya bank", "city union bank", "bandhan bank",
  "rbl bank", "jammu and kashmir bank", "karnataka bank", "dcb bank", "tamilnad mercantile bank",
  "dhanlaxmi bank", "csb bank", "equitas small finance bank", "au small finance bank",
  "ujjivan small finance bank", "suryoday small finance bank", "utkarsh small finance bank",
  "fincare small finance bank", "capital small finance bank", "esaf small finance bank",
  "jana small finance bank", "shivalik small finance bank", "unity small finance bank",
  "paytm payments bank", "airtel payments bank", "india post payments bank", "fino payments bank",
  "jio payments bank", "nsdl payments bank", "standard chartered bank", "citi bank", "hsbc bank",
  "dbs bank", "barclays bank", "deutsche bank", "jpmorgan chase bank"
];

export default function IFSCTemplate() {
  const { data: banks, isLoading } = useBanks();

  const getBankPriority = (name: string) => {
    const lowerName = name.toLowerCase();
    const idx = POPULAR_BANKS_ORDER.findIndex(b => lowerName.includes(b));
    return idx === -1 ? 999 : idx;
  };

  // If loading, show skeletons or empty
  const displayBanks = banks 
    ? [...banks].sort((a, b) => getBankPriority(a.name) - getBankPriority(b.name)).slice(0, 54) 
    : Array.from({ length: 54 }).map((_, i) => ({ id: i, name: 'Bank Name', slug: '' }));

  return (
    <div className={styles.pageContainer}>
      {/* 
        Breadcrumbs placeholder. In actual app, use the common Breadcrumb component.
        <Breadcrumbs paths={[{label: 'Home', url: '/'}, {label: 'Banking', url: '/banking'}, {label: 'IFSC Code'}]} />
      */}
      <div className={styles.breadcrumbs}>
        <span>Home</span> &gt; <span>Banking</span> &gt; <span>IFSC Code</span>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.leftColumn}>
          <div className={styles.headerBanner}>
            <div className={styles.bannerContent}>
              <h1 className={styles.pageTitle}>{IFSC_COPY.PAGE_TITLE}</h1>
              <p className={styles.pageDesc}>{IFSC_COPY.PAGE_DESCRIPTION}</p>
            </div>
            {/* The right side of the banner (illustration) goes here if needed */}
          </div>

          <IFSCFinder />
          
          <div className={styles.listSection}>
            <h3 className={styles.listTitle}>{IFSC_COPY.ALL_BANKS_LIST_TITLE}</h3>
            <div className={styles.bankGridWrapper}>
              <div className={styles.bankGrid}>
                {displayBanks.map((bank, i) => (
                  <Link href={`/banking/ifsc-code/${bank.slug || toIFSCSlug(bank.name)}`} key={bank.id || i} className={styles.bankBox}>
                    <span className={styles.bankBoxName}>{bank.name}</span>
                    <ChevronRightIcon />
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div style={{ marginTop: '12px' }}>
            <PopularBanks />
          </div>

          <div style={{ marginTop: '12px' }}>
            <DifferenceBlock />
          </div>

          <div style={{ marginTop: '12px' }}>
            <FAQsBlock />
          </div>
        </div>

        <div className={styles.rightColumn}>
          {/* Ad slot placeholder from design */}
          <div className={styles.adPlaceholder}>
            ADVERTISEMENT
          </div>
        </div>
      </div>
    </div>
  );
}
