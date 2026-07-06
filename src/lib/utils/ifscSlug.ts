export const toIFSCSlug = (name: string | null | undefined): string => {
  if (!name) return '';
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-') // Replace non-alphanumeric chars with hyphens
    .replace(/^-+|-+$/g, '');    // Trim hyphens from start/end
};

export const fromIFSCSlug = (slug: string | null | undefined): string => {
  if (!slug) return '';
  
  // Format bank name for display from slug
  const formattedBankName = slug
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
    
  // Format specific acronyms if needed
  return formattedBankName
    .replace(/\bSbi\b/gi, 'SBI')
    .replace(/\bHdfc\b/gi, 'HDFC')
    .replace(/\bIcici\b/gi, 'ICICI')
    .replace(/\bIdfc\b/gi, 'IDFC')
    .replace(/\bPnb\b/gi, 'PNB')
    .replace(/\bBob\b/gi, 'BOB');
};
