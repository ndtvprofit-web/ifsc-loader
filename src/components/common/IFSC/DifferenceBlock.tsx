import React from 'react';
import styles from './DifferenceBlock.module.scss';

const DifferenceBlock = () => {
  return (
    <div className={styles.mainBlock}>
      <h2 className={styles.title}>Difference Between Branch Code, IFSC Code and MICR Code</h2>
      
      <p className={styles.paragraph}>
        The branch code is a unique identifier that helps distinguish one branch of a bank from another within the same network. It is typically a combination of numbers or letters assigned to each branch to facilitate easy identification and communication within the banking system. This code is important for internal record-keeping, customer service, and other administrative purposes within the bank.
      </p>
      
      <p className={styles.paragraph}>
        On the other hand, the IFSC (Indian Financial System Code) is a crucial code used for electronic fund transfers in India. It is an alphanumeric code that consists of 11 characters and is assigned by the Reserve Bank of India to each <strong>bank branch</strong> participating in the <strong>NEFT</strong> (National Electronic Funds Transfer) and <strong>RTGS</strong> (Real Time Gross Settlement) systems. The <strong>IFSC code</strong> helps ensure accurate routing of funds between banks and branches, thereby minimizing errors and delays in transactions.
      </p>
      
      <p className={styles.paragraph}>
        Additionally, the MICR (Magnetic Ink Character Recognition) code is a technology used for authenticating banks on documents like cheques. It consists of a unique combination of numbers and characters printed in magnetic ink at the bottom of cheques to facilitate automated processing.
      </p>
      
      <p className={styles.paragraph}>
        The MICR code helps in identifying the bank and branch where the cheque is drawn, ensuring secure and efficient cheque processing.
      </p>
      
      <p className={styles.paragraph}>
        In summary, while the branch code helps identify specific bank branches within a network, the IFSC code is essential for electronic fund transfers, and the MICR code plays a vital role in authenticating banks on cheques for efficient processing. Together, these codes play a crucial role in ensuring smooth and secure financial transactions within the banking system.
      </p>
    </div>
  );
};

export default DifferenceBlock;
