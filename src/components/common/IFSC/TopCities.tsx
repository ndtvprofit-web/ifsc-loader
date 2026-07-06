'use client';

import React from 'react';
import styles from './TopCities.module.scss';

const ChevronRight = () => (
  <svg width="5" height="8" viewBox="0 0 5 8" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1 1L4 4L1 7" stroke="#7A8B94" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

const CITIES_SUFFIX = [
  "Mumbai IFSC", "Delhi IFSC", "Kolkata IFSC",
  "Pune IFSC", "Bangalore IFSC", "Chennai IFSC",
  "Ahmedabad IFSC", "Hyderabad IFSC", "Gurgaon IFSC",
  "Jaipur IFSC", "Lucknow IFSC", "Thane IFSC"
];

interface TopCitiesProps {
  bankName?: string;
  cities?: string[]; // Optional prop to pass dynamic cities
}

export default function TopCities({ bankName = "Axis Bank", cities = CITIES_SUFFIX }: TopCitiesProps) {
  // Cap to 12 items (3x4 grid)
  const displayCities = cities.slice(0, 12);

  return (
    <div className={styles.mainBlock}>
      <h2 className={styles.title}>
        Top Cities of {bankName} IFSC Code
      </h2>

      <div className={styles.gridContainer}>
        <div className={styles.citiesGrid}>
          {displayCities.map((suffix, index) => (
            <div key={index} className={styles.cityItem}>
              <span className={styles.cityName}>{`${bankName} ${suffix.replace(' IFSC', '')} IFSC`}</span>
              <ChevronRight />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
