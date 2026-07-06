# Configurable Unknowns

This document contains configuration variables and structural decisions that are critical for the IFSC module but whose exact production values are currently unknown. These should be configured later when integrating this code into the main repository.

## 1. Frontend Page Route
- **Unknown**: The exact URL path for the IFSC finder page (e.g., `/ifsc`, `/banking/ifsc`, `/ifsc-code`).
- **Placeholder used**: `/ifsc`
- **Where to change**: `src/lib/constants/routes.ts` -> `PATH.IFSC_FINDER`

## 2. API Host URL
- **Unknown**: The base URL where the Python backend APIs are hosted.
- **Placeholder used**: `https://dataapi.ndtvprofit.com`
- **Where to change**: `src/lib/constants/host.ts` -> `HOST_CONST.IFSC_API_HOST`

## 3. SEO Metadata Strings
- **Unknown**: Exact marketing copy for the page title and description.
- **Placeholder used**: Generic placeholder titles based on the design mockup.
- **Where to change**: `src/lib/constants/metadata.ts` -> `PAGE_METADATA.IFSC_FINDER`

## 4. UI Marketing Copy
- **Unknown**: Paragraphs and descriptive text surrounding the tool as well as specific advertisement slots.
- **Placeholder used**: Text extracted from the design screenshot.
- **Where to change**: `src/lib/constants/ifsc.ts` -> `IFSC_COPY`

## 5. API Endpoints
- **Unknown**: The backend scripts use root paths like `/banks` in the developer's python test file. Do these have a prefix like `/api/v1` in production?
- **Placeholder used**: `/banks`, `/states`, `/districts`, `/branches`, `/ifsc`
- **Where to change**: `src/lib/constants/api.ts` -> `API_CONST.IFSC_*`
