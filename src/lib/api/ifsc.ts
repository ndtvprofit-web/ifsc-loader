import { HOST_CONST } from '@/lib/constants/host';
import { API_CONST } from '@/lib/constants/api';
import { serverFetch } from '@/lib/api/core';

export interface Bank {
  id: number;
  name: string;
  slug: string;
}

export interface State {
  id: number;
  name: string;
  slug: string;
  iso3166: string;
}

export interface District {
  id: number;
  name: string;
  slug: string;
}

export interface Branch {
  ifsc: string;
  branch_name: string;
  centre: string;
  city: string;
  address: string;
  contact: string;
  imps: boolean;
  rtgs: boolean;
  neft: boolean;
  upi: boolean;
  micr: string;
  swift: string;
}

export interface IFSCDetails extends Branch {
  bank_name: string;
  state_name: string;
  district_name: string;
}

export async function fetchBanks(searchQuery?: string): Promise<Bank[]> {
  const queryParam = searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : '';
  return serverFetch<Bank[]>(
    `${HOST_CONST.IFSC_API_HOST}${API_CONST.IFSC_BANKS}${queryParam}`,
    {
      revalidate: searchQuery ? 60 : 3600, // Short cache for searches, long for all
      tags: searchQuery ? ['banks-search'] : ['banks'],
    }
  );
}

export async function fetchStates(bankSlug: string): Promise<State[]> {
  return serverFetch<State[]>(
    `${HOST_CONST.IFSC_API_HOST}${API_CONST.IFSC_STATES}?bank_slug=${bankSlug}`,
    {
      revalidate: 3600,
      tags: [`states-${bankSlug}`],
    }
  );
}

export async function fetchDistricts(bankSlug: string, stateSlug: string): Promise<District[]> {
  return serverFetch<District[]>(
    `${HOST_CONST.IFSC_API_HOST}${API_CONST.IFSC_DISTRICTS}?bank_slug=${bankSlug}&state_slug=${stateSlug}`,
    {
      revalidate: 3600,
      tags: [`districts-${bankSlug}-${stateSlug}`],
    }
  );
}

export async function fetchBranches(bankSlug: string, stateSlug: string, districtSlug: string): Promise<Branch[]> {
  return serverFetch<Branch[]>(
    `${HOST_CONST.IFSC_API_HOST}${API_CONST.IFSC_BRANCHES}?bank_slug=${bankSlug}&state_slug=${stateSlug}&district_slug=${districtSlug}`,
    {
      revalidate: 3600,
      tags: [`branches-${bankSlug}-${stateSlug}-${districtSlug}`],
    }
  );
}

export async function fetchIFSCDetails(ifsc: string): Promise<IFSCDetails> {
  return serverFetch<IFSCDetails>(
    `${HOST_CONST.IFSC_API_HOST}${API_CONST.IFSC_DETAILS}?ifsc_code=${ifsc}`,
    {
      revalidate: 86400, // Very infrequent update for a single IFSC
      tags: [`ifsc-${ifsc}`],
    }
  );
}
