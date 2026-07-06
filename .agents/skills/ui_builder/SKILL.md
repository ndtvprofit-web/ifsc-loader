---
name: ui-builder
description: >-
  Strictly translates UI screenshots, design links, and CSS snippets into pixel-perfect React components and CSS Modules according to ui-rules.md. Enforces exact border-to-border gap measurements.
---

# UI Builder

## Overview
This skill acts as a strict, pixel-perfect frontend developer for this project. Given a UI screenshot, an Adobe XD link, and/or CSS snippets from a design tool, this skill will rigorously enforce the project's `ui-rules.md` to produce flawless React components and CSS Modules. It places extreme emphasis on border-to-border layout accuracy and exact text transcription.

## Dependencies
None.

## Quick Start
When prompted by the user to build a UI block, they will provide:
1. The Adobe XD or Figma design link.
2. The absolute path to a local screenshot of the UI block.
3. The name of the specific block to build.

## Workflow

### 1. Automated Information Extraction
- **Read Guidelines:** The agent MUST read `ui-rules.md` at the start of the task to refresh memory on strict definitions of "gap" (border-to-border) and text reference rules.
- **Run Browser Subagent:** You MUST immediately launch a `browser_subagent`. Supply the local image path in `MediaPaths`. Give the subagent two strict tasks:
  1. Navigate to the provided Adobe XD link, find the named block, and extract all CSS properties, container bounds, fonts, and border-to-border gap mathematics.
  2. Perform an exact OCR transcription of the local image, copying every string verbatim, noting punctuation and bold tags.
- **Strict Subagent Focus:** When using the browser subagent, instruct it to DO NOT waste time analyzing other components, screens, or menus. Focus EXCLUSIVELY on the block component mentioned by the user. Do not click 'All Screens' or navigate away from the spec view.
- **STATIC UI ONLY:** DO NOT connect the block to any APIs, databases, hooks, or backend logic. Build the UI *exactly* as it is in the screenshot using strictly hardcoded, static text and mock arrays if necessary. 

### 2. Component Generation
- **Create Files:** Generate the React component (`.tsx`) and the corresponding CSS Module (`.module.scss`).
- **Enforce Dimensions:** Set absolute or explicit widths as dictated by the design specs. 
  - **CRITICAL:** If you apply padding to a container that has a strict exact width/height, you MUST apply `box-sizing: border-box;`. Without this, the browser will balloon the container past its required dimensions.
  - **Dynamic Heights:** Do NOT rigidly lock a container's `height` if it encapsulates dynamic text that could wrap or shift (e.g. FAQs blocks). Instead, drop the explicit `height` and explicitly set `padding-bottom: Xpx` to guarantee the final distance between the bottom-most element and the container boundary.
- **Tame Line-Heights:** Design tools (like XD) often provide shorthand fonts (e.g., `font: bold 20px/46px`) where the line-height (46px) is drastically larger than the element's bounding box height (27px). This causes visual bleeding in HTML. You MUST override these `line-height` attributes or use Flexbox properties to ensure the visual bounding box of the rendered text precisely matches the design's stated box height.
- **Prevent Unwanted Wrapping:** If a text box has a strict exact width and height and should fit on one line (e.g., titles), add `white-space: nowrap;` so the browser does not unexpectedly wrap the text due to font rendering.
- **Use Flexbox for Gaps:** Absolute positioning mathematics can be unreliable in CSS for strict pixel-perfect gaps due to line-heights. Prefer wrapping elements in `display: flex` containers and using explicit `margin` or `gap: Xpx` to guarantee an indisputable border-to-border distance.
- **Copy Text Verbatim:** Copy all text from the screenshot exactly. Do not truncate, paraphrase, or change capitalization.

### 3. Verification
- Validate mathematically that the gap between Element A and Element B is exactly what the prompt/screenshot demanded.
- Verify that text strings match the screenshot verbatim.
- Summarize the structural layout decisions in the final response to the user to prove that dimensions and gaps were strictly honored.

## Common Mistakes
- **Ignoring line-height bleed:** Forgetting that `line-height` expands the text's bounding box beyond its `height` property, ruining gap measurements.
- **Assuming text content:** Writing "Popular banks..." instead of looking at the screenshot and writing "Popular Banks IFSC Code".
- **Center-to-Center Gaps:** Measuring a gap from the center of an element instead of strictly border-to-border.
