import type { Metadata } from 'next';
// In the actual app, import generatePageMetadata from '@/lib/api/generatePageMetadata';
// import { generatePageMetadata } from '@/lib/api/generatePageMetadata';
import { HOST_CONST } from '@/lib/constants/host';
import { PAGE_METADATA } from '@/lib/constants/metadata';
import { PATH } from '@/lib/constants/routes';
import IFSCTemplate from '@/components/templates/IFSC';

export async function generateMetadata(): Promise<Metadata> {
  const title = PAGE_METADATA.IFSC_FINDER.title;
  const description = PAGE_METADATA.IFSC_FINDER.description;
  const canonical = `${HOST_CONST.HOST_URL}${PATH.IFSC_FINDER}`;

  // This mimics what generatePageMetadata does, since we don't have the real helper available in this mock env
  return {
    title: { absolute: title },
    description,
    openGraph: { title, description },
    twitter: { title, description },
    appleWebApp: { title },
    alternates: { canonical },
  };
}

export default async function IFSCPage() {
  return <IFSCTemplate />;
}
