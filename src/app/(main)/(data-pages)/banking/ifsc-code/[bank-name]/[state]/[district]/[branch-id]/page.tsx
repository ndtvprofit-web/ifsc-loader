import React from 'react';
import styles from '@/components/templates/IFSC/IFSC.module.scss';
import IFSCDetailsCard from '@/components/common/IFSC/IFSCDetailsCard';
import BankBranchesSection from '@/components/common/IFSC/BankBranchesSection';
import BankFAQsBlock from '@/components/common/IFSC/BankFAQsBlock';
import PopularBanks from '@/components/common/IFSC/PopularBanks';
import TopCities from '@/components/common/IFSC/TopCities';
import DifferenceBlock from '@/components/common/IFSC/DifferenceBlock';

import { fromIFSCSlug } from '@/lib/utils/ifscSlug';

interface PageProps {
  params: Promise<{
    'bank-name': string;
    state: string;
    district: string;
    'branch-id': string;
  }>;
}

export default async function IFSCDetailsPage({ params }: PageProps) {
  const resolvedParams = await params;
  const rawBankName = resolvedParams['bank-name'];
  const displayBankName = fromIFSCSlug(rawBankName);
  
  const displayStateName = fromIFSCSlug(resolvedParams.state);
  const displayDistrictName = fromIFSCSlug(resolvedParams.district);
  const branchIfscCode = resolvedParams['branch-id'].toUpperCase();

  // We could also format state, district, branch for breadcrumbs but for now we'll just show bank name
  
  return (
    <div className={styles.pageContainer}>
      <div className={styles.breadcrumbs}>
        <span>Home</span> &gt; <span>Banking</span> &gt; <span>IFSC Code</span> &gt; <span>{displayBankName}</span>
      </div>

      <div className={styles.mainContent}>
        <div className={styles.leftColumn}>
          
          <IFSCDetailsCard ifscCode={branchIfscCode} />
          
          <div style={{ marginTop: '20px' }}>
            <BankBranchesSection 
              bankName={displayBankName} 
              stateName={displayStateName} 
              districtName={displayDistrictName} 
            />
          </div>
          
          <div style={{ marginTop: '20px' }}>
            <BankFAQsBlock />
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
