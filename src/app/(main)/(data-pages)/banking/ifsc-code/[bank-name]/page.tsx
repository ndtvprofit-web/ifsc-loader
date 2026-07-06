import React from 'react';
import styles from '@/components/templates/IFSC/IFSC.module.scss';
import IFSCFinder from '@/components/common/IFSC/IFSCFinder';
import SelectState from '@/components/common/IFSC/SelectState';
import TopCities from '@/components/common/IFSC/TopCities';
import PopularBanks from '@/components/common/IFSC/PopularBanks';
import DifferenceBlock from '@/components/common/IFSC/DifferenceBlock';
import AboutBankIFSC from '@/components/common/IFSC/AboutBankIFSC';
import BankFAQsBlock from '@/components/common/IFSC/BankFAQsBlock';

import { fromIFSCSlug } from '@/lib/utils/ifscSlug';

interface PageProps {
  params: Promise<{
    'bank-name': string;
  }>;
}

export default async function BankDetailsPage({ params }: PageProps) {
  const resolvedParams = await params;
  const rawBankName = resolvedParams['bank-name'];
  const displayBankName = fromIFSCSlug(rawBankName);

  return (
    <div className={styles.pageContainer}>
      <div className={styles.breadcrumbs}>
        <span>Home</span> &gt; <span>Banking</span> &gt; <span>IFSC Code</span> &gt; <span>{displayBankName}</span>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.leftColumn}>
          {/* We will build out the rest of the Bank Details blocks here as requested */}
          <IFSCFinder title={`${displayBankName} IFSC Code Finder`} dynamicTitleEnabled={true} initialBankName={displayBankName} />
          
          <div style={{ marginTop: '30px' }}>
            <SelectState bankName={displayBankName} />
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <PopularBanks />
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <TopCities bankName={displayBankName} />
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <DifferenceBlock />
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <AboutBankIFSC />
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <BankFAQsBlock />
          </div>
        </div>

        <div className={styles.rightColumn}>
          <div className={styles.adPlaceholder}>
            ADVERTISEMENT
          </div>
        </div>
      </div>
    </div>
  );
}
