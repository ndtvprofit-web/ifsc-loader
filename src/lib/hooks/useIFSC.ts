'use client';

import useSWR from 'swr';
import { swrFetcher } from '@/lib/api/core';
import type { Bank, State, District, Branch, IFSCDetails } from '@/lib/api/ifsc';

// We use useSWR directly instead of useMarketSWR since IFSC data is static, not live stock market prices.

export function useBanks(searchQuery?: string) {
  const queryParam = searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : '';
  return useSWR<Bank[]>(`/api/v2/ifsc/banks${queryParam}`, swrFetcher);
}

export function useStates(bankSlug: string | null) {
  return useSWR<State[]>(bankSlug ? `/api/v2/ifsc/states?bank_slug=${bankSlug}` : null, swrFetcher);
}

export function useDistricts(bankSlug: string | null, stateSlug: string | null) {
  return useSWR<District[]>(
    bankSlug && stateSlug ? `/api/v2/ifsc/districts?bank_slug=${bankSlug}&state_slug=${stateSlug}` : null,
    swrFetcher
  );
}

export function useBranches(bankSlug: string | null, stateSlug: string | null, districtSlug: string | null) {
  return useSWR<Branch[]>(
    bankSlug && stateSlug && districtSlug ? `/api/v2/ifsc/branches?bank_slug=${bankSlug}&state_slug=${stateSlug}&district_slug=${districtSlug}` : null,
    swrFetcher
  );
}

export function useIFSCDetails(ifsc: string | null) {
  return useSWR<IFSCDetails>(ifsc ? `/api/v2/ifsc/details?ifsc_code=${ifsc}` : null, swrFetcher);
}
