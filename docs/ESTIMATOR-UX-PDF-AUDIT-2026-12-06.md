# Estimator UX and PDF audit

Owner: Steve Berke. Date: 6 December 2026.
Scope: eight-step estimator, shared forms used by all six business categories,
expanded estimate/discovery sections, optional ROI, estimate PDF and existing
validation. This is a presentation and consistency audit, not a penetration test,
production microphone test or real payment certification.

## Findings and corrections

| Priority | Finding | Correction and evidence |
| --- | --- | --- |
| High | Every line in the expanded ROI calculation used dark `rgb(39,50,68)` on a navy panel. An older selector assigned color directly to `li`, defeating inherited panel color. | Explicit bright text on calculation list items; also strengthened the explanation and supporting ROI metrics. Verify computed foreground on the deployed expanded state. |
| High | PDF omitted the approved 80% illustration while saying no fixed percentage was assumed. | Uses the same ROI function and shared explanatory copy as the page. Includes hours reclaimed, monthly/annual time value, illustrative payback, retained human work, operating-cost exclusions and eligible-credit assumption. It remains a scenario, not a verified savings forecast. |
| High | PDF showed only foundation inclusions even though the page has five paid build groups. | All five priced groups now have tailored scope descriptions and inclusions. Prices still come from the existing engine. |
| Medium | PDF was a continuous sequence of paragraphs with weak hierarchy and repeated statements. | Summary first: estimated build, separate discovery, ROI, invoice. Dedicated discovery/deliverables/requirements, credit/refund, scope detail and submitted-answer sections. Dark headings, consistent tables, margins and page numbers. |
| Medium | PDF pagination could leave a single line on an otherwise empty page; header drawing could alter the font/color used by the following continued paragraph. | Shortened duplicate transition copy, controlled section breaks and resets of text style after every page change. Near-empty-page regression checks added. |
| Medium | Answer summary omitted AI decision scope and cost-removal selections, so it was not a complete record of those responses. | Added readable decision scope and provider/software removal selections and amounts to the shared page/PDF answer summary. |
| Low | ROI wording existed independently in the page and PDF. | Shared title, scenario explanation, exclusions and empty-state wording reduce future drift. |

## Resulting PDF organization

1. Your estimate: branded price preview, separate discovery fee, ROI illustration
   and five-line invoice on the first page.
2. Discovery & Implementation Plan: what is purchased, four deliverables, video,
   supporting information, access requirements and delivery timing.
3. Credit, decisions and feasibility: 30-day conditions, payment illustration,
   non-proceeding rules, refund commitment and process. Restricted-system advisory
   is included only when flagged.
4. What is included in your build: all five groups, each with its actual allocation.
5. Your process and answers: the supplied description, readable answers,
   assumptions, separate operating costs and detailed ROI arithmetic.

The six standard sample documents are seven pages including full scope and answer
appendices. Page 1 is the compact overview; the remaining pages retain reviewable
scope and financial terms. This is not a seven-page sales summary. Long descriptions,
flagged systems and extra answers can add pages. No content is silently truncated.

## Review coverage

| Area | Assessment |
| --- | --- |
| Business area | Six active categories and disabled AI Commerce option preserved. No pricing/category changes. |
| Description | Six distinct prompts and editable examples checked by the existing render suite. Desktop journey reviewed; voice unavailable in the authenticated preview, see pending item below. |
| Process and scope | Visible answer cards, required people/team counts, optional uncertainty defaults retained. Shared required-field tests cover all categories. |
| Apps and software | Multi-app entry retained. Yes reveals required restricted-system details; missing details block forward navigation. No obsolete None-app guidance rendered. |
| Documents and data | Four required questions remain visible. No obsolete $0 instruction rendered. Readiness and other missing required answers block Continue and sidebar skips. |
| Time and costs | Optional status retained as instructed. Missing hours/rate shows a return action, not invented ROI figures. |
| Your estimate | All twelve top-level accordions opened for desktop review. ROI was the only expanded section found mixing dark text into a dark panel. White discovery/answer/inclusion panels retain readable dark text. No desktop horizontal overflow. |
| Discovery payment | Example preview remains non-purchasable. Actual checkout and consents reviewed in source, not submitted. No change to Stripe mode or terms. |
| PDF | Six category PDFs plus flagged-system variants checked for amounts, terms, text bounds, ROI, inclusions, pagination and unchanged input state. Finance pages rendered and visually inspected. |
| Pricing | Existing six-category totals, fixed foundation and 15% discovery retained. UI/PDF illustration does not mutate engine output, saved forecasts or price rules. |
| Privacy/data | No live payment, email, customer-record write, database schema or Make/billing automation changes. |

## Items for Steve's review, not silently changed

| Priority | Item | Recommended next step |
| --- | --- | --- |
| High, verification | Dictation reports unavailable in the preview browser. This observation does not establish whether production microphone access or transcription is working. | Run a real production microphone test separately. Do not represent typing-only review as a voice test. |
| Medium, planned decision | ROI inputs are still optional. | Decide required fields in the separate step revision Steve already requested. No new mandatory inputs in this release. |
| Medium, financial illustration | Payback is based on working-capacity value before ongoing costs and assumes eligible discovery credit. | Keep these qualifiers visible. This is not cash ROI or net profit; do not relabel it as guaranteed payback. |
| Medium, document length | Full sample PDF is seven pages because it includes full scope, terms and answers. | Review page 1 as the overview. Decide later if a separate shorter summary export is useful; do not remove financial terms silently. |
| Medium, verification | Phone/tablet visual and touch review remains pending. Cloud browser lacks a viewport-resize API. | Review real devices before claiming responsive-device QA is complete. CSS stacks metrics/choices at narrow widths; source review is not a device test. |
| Medium, verification | No real checkout transaction, receipt email or saved-customer lifecycle test was performed. | Keep this separate from visual QA and use the existing approved test-payment process. |
| Low, internal content | Content Only remains exposed in the estimator navigation by Steve's earlier instruction. | Before public launch decide whether this saved editorial page should remain client-visible. It was not removed during this audit. |

## Verification and rollback

Rollback source: 4a68c5ea9441ebcaacf82fcfcfab461db56dc9ad.
Domain and PDF suites verify six prices, separate discovery/credit/refund terms,
all five inclusions, unchanged required-field behavior and unchanged pricing-engine
forecasts. Build/Worker artifact generated through the existing build process.
Preview browser checks and production deployment must be verified before marking
this work operational. No new service, data store, approval tracker or architecture.
