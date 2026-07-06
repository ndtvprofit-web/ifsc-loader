'use client';
import React, { useState } from 'react';
import Link from 'next/link';
import styles from './IFSCFinder.module.scss';
import IFSCDropdown from './IFSCDropdown';
import IFSCBankSearchDropdown from './IFSCBankSearchDropdown';
import { useRouter } from 'next/navigation';
import { IFSC_COPY } from '@/lib/constants/ifsc';
import { useBanks, useStates, useDistricts, useBranches, useIFSCDetails } from '@/lib/hooks/useIFSC';
import { toIFSCSlug } from '@/lib/utils/ifscSlug';

const MagnifyIcon = () => (
  <svg id="MDI_magnify" data-name="MDI / magnify" xmlns="http://www.w3.org/2000/svg" width="21.266" height="21.266" viewBox="0 0 21.266 21.266">
    <g id="Boundary" fill="none" stroke="rgba(0,0,0,0)" strokeWidth="1" opacity="0">
      <rect width="21.266" height="21.266" stroke="none"/>
      <rect x="0.5" y="0.5" width="20.266" height="20.266" fill="none"/>
    </g>
    <path id="Path_magnify" data-name="Path / magnify" d="M8.76,3a5.763,5.763,0,0,1,4.377,9.508l.239.239h.7l4.43,4.43-1.329,1.329-4.43-4.43v-.7l-.239-.239A5.761,5.761,0,1,1,8.76,3m0,1.772A3.987,3.987,0,1,0,12.747,8.76,3.971,3.971,0,0,0,8.76,4.772Z" transform="translate(-0.342 -0.342)" fill="#FFFFFF"/>
  </svg>
);

interface IFSCFinderProps {
  title?: string;
  dynamicTitleEnabled?: boolean;
  initialBankName?: string;
}

export default function IFSCFinder({ title, dynamicTitleEnabled = false, initialBankName }: IFSCFinderProps = {}) {
  const router = useRouter();
  const [bankSlug, setBankSlug] = useState<string | null>(null);
  const [stateSlug, setStateSlug] = useState<string | null>(null);
  const [districtSlug, setDistrictSlug] = useState<string | null>(null);
  const [branchIfsc, setBranchIfsc] = useState<string>('');

  const formatResult = (str?: string) => {
    if (!str) return '';
    let formatted = str.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
    formatted = formatted.replace(/\bIcici\b/g, 'ICICI');
    formatted = formatted.replace(/\bHdfc\b/g, 'HDFC');
    formatted = formatted.replace(/\bSbi\b/g, 'SBI');
    return formatted;
  };

  const [showDetailsForm, setShowDetailsForm] = useState(false);
  const [ifscInput, setIfscInput] = useState('');
  const [searchIfsc, setSearchIfsc] = useState<string | null>(null);

  const { data: banks, isLoading: isLoadingBanks } = useBanks();
  const { data: states, isLoading: isLoadingStates } = useStates(bankSlug);
  const { data: districts, isLoading: isLoadingDistricts } = useDistricts(bankSlug, stateSlug);
  const { data: branches, isLoading: isLoadingBranches } = useBranches(bankSlug, stateSlug, districtSlug);
  const { data: ifscDetails, isLoading: isLoadingDetails } = useIFSCDetails(searchIfsc);

  React.useEffect(() => {
    if (initialBankName && banks && !bankSlug) {
      const targetSlug = toIFSCSlug(initialBankName);
      const match = banks.find(b => b.slug === targetSlug || toIFSCSlug(b.name) === targetSlug);
      if (match) {
        setBankSlug(match.slug);
      }
    }
  }, [initialBankName, banks, bankSlug]);

  const handleBankChange = (slug: string) => {
    setBankSlug(slug);
    setStateSlug(null);
    setDistrictSlug(null);
    setBranchIfsc('');
  };

  const handleStateChange = (slug: string) => {
    setStateSlug(slug);
    setDistrictSlug(null);
    setBranchIfsc('');
  };

  const handleDistrictChange = (slug: string) => {
    setDistrictSlug(slug);
    setBranchIfsc('');
  };


  const handleDetailsToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    setShowDetailsForm(!showDetailsForm);
  };

  const handleIfscSearch = () => {
    if (ifscInput.trim().length === 11) {
      setSearchIfsc(ifscInput.trim());
    }
  };

  const selectedBankName = bankSlug && banks ? banks.find(b => b.slug === bankSlug)?.name : null;
  const baseTitle = title || IFSC_COPY.WIDGET_TITLE;
  const displayTitle = (dynamicTitleEnabled && selectedBankName) 
    ? `${selectedBankName} IFSC Code Finder` 
    : baseTitle;

  return (
    <div className={styles.finderCard}>
      <h2 className={styles.finderTitle} style={{ whiteSpace: 'nowrap' }}>{displayTitle}</h2>

      <div className={styles.controlsGrid}>
        <div className={styles.fullWidth}>
          <IFSCBankSearchDropdown
            value={bankSlug || ''}
            onChange={handleBankChange}
            placeholder={IFSC_COPY.SELECT_BANK_PLACEHOLDER}
            initialName={selectedBankName}
          />
        </div>

        <div className={styles.threeColumn}>
          <IFSCDropdown
            value={stateSlug || ''}
            onChange={handleStateChange}
            options={states ? states.map(s => ({ id: s.slug, name: s.name })) : []}
            placeholder={IFSC_COPY.SELECT_STATE_PLACEHOLDER}
            disabled={!bankSlug}
            isLoading={isLoadingStates}
          />
          <IFSCDropdown
            value={districtSlug || ''}
            onChange={handleDistrictChange}
            options={districts ? districts.map(d => ({ id: d.slug, name: d.name })) : []}
            placeholder={IFSC_COPY.SELECT_DISTRICT_PLACEHOLDER}
            disabled={!stateSlug}
            isLoading={isLoadingDistricts}
          />
          <IFSCDropdown
            value={branchIfsc}
            onChange={setBranchIfsc}
            options={branches ? branches.map(b => ({ id: b.ifsc, name: b.branch_name })) : []}
            placeholder={IFSC_COPY.SELECT_BRANCH_PLACEHOLDER}
            disabled={!districtSlug}
            isLoading={isLoadingBranches}
          />
        </div>
      </div>

      <div className={styles.finderFooter}>
        <div className={styles.alreadyHaveCode}>
          <p>{IFSC_COPY.ALREADY_HAVE_CODE}</p>
          <a href="#" className={styles.checkLink} onClick={handleDetailsToggle}>{IFSC_COPY.CHECK_DETAILS}</a>
          
          {showDetailsForm && (
            <div className={styles.detailsToggleBox}>
              <div className={styles.ifscInputGroup}>
                <div className={styles.inputContainer}>
                  <label className={styles.ifscLabel}>IFSC Code</label>
                  <input 
                    type="text" 
                    className={styles.ifscInputBox} 
                    value={ifscInput}
                    onChange={(e) => setIfscInput(e.target.value.toUpperCase())}
                    maxLength={11}
                  />
                </div>
                <button 
                  className={styles.getDetailsButton} 
                  onClick={handleIfscSearch}
                  disabled={ifscInput.trim().length !== 11 || isLoadingDetails}
                >
                  <MagnifyIcon />
                  Get Bank Details
                </button>
              </div>
              
              {ifscDetails && Object.keys(ifscDetails).length > 0 && !(ifscDetails as any).error && (
                <div className={styles.resultBox}>
                  <p className={styles.resultLabel}>Bank Name</p>
                  <p className={styles.bankNameResult}>{formatResult(ifscDetails.bank_name)}</p>
                  
                  <div className={styles.dashedLine}></div>
                  
                  <div className={styles.resultRow}>
                    <span className={styles.rowLabel}>State</span>
                    <span className={styles.rowValue}>{formatResult(ifscDetails.state_name)}</span>
                  </div>
                  
                  <div className={styles.resultRow}>
                    <span className={styles.rowLabel}>District</span>
                    <span className={styles.rowValue}>{formatResult(ifscDetails.district_name)}</span>
                  </div>
                  
                  <div className={styles.resultRow}>
                    <span className={styles.rowLabel}>Branch</span>
                    <span className={styles.rowValue}>{formatResult(ifscDetails.branch_name)}</span>
                  </div>
                </div>
              )}
              {(ifscDetails as any)?.error && (
                <div className={styles.resultBox}>
                  <p className={styles.errorText}>{(ifscDetails as any).error}</p>
                </div>
              )}
            </div>
          )}
        </div>
        
        {bankSlug && stateSlug && districtSlug && branchIfsc ? (
          <Link 
            className={styles.searchButton}
            href={`/banking/ifsc-code/${bankSlug}/${stateSlug}/${districtSlug}/${branchIfsc.toLowerCase()}`}
            style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}
          >
            <MagnifyIcon />
            {IFSC_COPY.SEARCH_BUTTON_TEXT}
          </Link>
        ) : (
          <button 
            className={styles.searchButton}
            disabled={true}
          >
            <MagnifyIcon />
            {IFSC_COPY.SEARCH_BUTTON_TEXT}
          </button>
        )}
      </div>
    </div>
  );
}
