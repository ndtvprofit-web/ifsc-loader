# Backend Integration Notes

This document tracks all backend integration tasks and logic connections that are deferred until the UI is fully complete.

## Routing and Linking
- Convert static `div` or `a` tags without `href` to Next.js `<Link>` components in the following UI blocks:
  - `PopularBanks`: Link to `/ifsc-code/[bank-name]`
  - `TopCities`: Link to `/ifsc-code/[bank-name]/[state]/[city]` (or relevant city routing)
  - `SelectState`: Link to `/ifsc-code/[bank-name]/[state]`
- Ensure `text-overflow: ellipsis` truncation continues to work smoothly on dynamic data.

## Dynamic Pre-Selection (IFSC Finder)
- On the **Bank Details Page** (`/ifsc-code/[bank-name]`), the `IFSCFinder` component should read the `[bank-name]` URL parameter and pre-select the Bank in the first dropdown, while leaving State/District/Branch empty.
- On the **IFSC Details Page** (`/ifsc-code/[bank-name]/[state]/[district]/[branch-id]`), the `IFSCFinder` should pre-select all fields based on the URL parameters.

## API Fetching
- Replace the hardcoded arrays (e.g., `HARDCODED_CITIES`, `banks` array in `PopularBanks`, `states` if hardcoded) with live data from the SWR hooks mapped in `useIFSC.ts`.
- Replace hardcoded FAQs in `BankFAQsBlock` and `FAQsBlock` with dynamic FAQ data if served from a CMS/API, or keep static if they are static content.
