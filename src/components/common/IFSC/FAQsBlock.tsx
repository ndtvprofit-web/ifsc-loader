import React from 'react';
import styles from './FAQsBlock.module.scss';

const faqs = [
  {
    question: "How many national holidays are there in India which is observed in every state and union territory without exception?",
    answer: "There are 3 such public holidays which are observed all over India without exception and these are Republic Day, Independence Day, and Gandhi Jayanti. Republic Day falls on 26 January, Independence Day is on 15 August, and Gandhi Jayanti is on 2 October every year.",
    expanded: true
  },
  {
    question: "How many public holidays are there in India?",
    expanded: false
  },
  {
    question: "Are public or government holidays the same across all states in India?",
    expanded: false
  },
  {
    question: "Can I take the public holiday of one state in another state?",
    expanded: false
  },
  {
    question: "Is New Year a public holiday in any state in India?",
    expanded: false
  },
  {
    question: "How many holidays are granted to Indian government employees?",
    expanded: false
  }
];

// SVG for the chevron based on project standards provided in earlier index.tsx
const ChevronIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="10" height="6" viewBox="0 0 5.169 8.371" className={styles.chevron}>
    <path id="Path_chevron-right" data-name="Path / chevron-right" d="M8.59,13.38l3.195-3.195L8.59,6.984,9.574,6l4.185,4.185L9.574,14.371Z" transform="translate(-8.59 -6)" fill="#5c6f77"/>
  </svg>
);

const FAQsBlock = () => {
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

export default FAQsBlock;
