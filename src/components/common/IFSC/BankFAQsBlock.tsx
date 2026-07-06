import React from 'react';
import styles from './FAQsBlock.module.scss'; // Reusing the exact same CSS

const faqs = [
  {
    question: "How can you use an account number to find an AXIS Bank IFSC Code?",
    answer: "You can’t find the Axis Bank IFSC Code using the account number. Instead, you need to find the IFSC code using the bank branch. You can use Axis bank’s Website, RBI website, or third-party websites like the BankBazaar website and the CreditMantri website.",
    expanded: true
  },
  {
    question: "Is there an IFSC code on the Axis Bank credit card?",
    expanded: false
  },
  {
    question: "What is Axis Bank’s CIF number?",
    expanded: false
  },
  {
    question: "What is Axis Bank’s BSR code?",
    expanded: false
  },
  {
    question: "How do I find the branch code for my Axis Bank account?",
    expanded: false
  }
];

const ChevronIcon = () => (
  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" className={styles.chevron}>
    <path d="M1 1L6 6L11 1" stroke="#7A8B94" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const BankFAQsBlock = () => {
  return (
    <div className={styles.mainBlock}>
      <h2 className={styles.title}>FAQs</h2>
      
      <div className={styles.faqList}>
        {faqs.map((faq, idx) => (
          <div key={idx} className={styles.faqRow}>
            <div className={styles.faqHeader}>
              <h3 className={styles.question}>{faq.question}</h3>
              <ChevronIcon />
            </div>
            {faq.expanded && faq.answer && (
              <p className={styles.answer}>{faq.answer}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default BankFAQsBlock;
