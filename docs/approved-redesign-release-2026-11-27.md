# Approved redesign release (2026-11-27)

The project owner approved the existing KAU Academic Planner typography, layout,
SVG motion, and interactions for production. This release made no academic-data,
authentication, API, billing, or Azure infrastructure changes.

## Source and rollback

- Runtime source commit: `76c55b19ae9ef4b1914020adfa78ee76ee94be60`
- GitHub branch: `redesign/accounting-design-system`, fast-forwarded into `main`
- Pre-redesign Git tag: `backup/pre-redesign-20261127` at `c2f71e1661e58ab3193c74c445dcd67be2da9745`
- Local pre-redesign ZIP: `build/deployment/pre-redesign-main-c2f71e1.zip` in the separate baseline worktree
- Pre-redesign ZIP SHA-256: `64c198755bfae2c2f02915debe1e2676adb2935c27efd37f54680b1d5aefed40`
- Approved ZIP: `build/deployment/kau-academic-planner-76c55b19.zip`
- Approved ZIP SHA-256: `ef0949b1e1987ed4336de19aa9fb7c3cfe7b1e8edfd9fdaeef0e326dd2caba55`

The rollback ZIP is a code package, not a backup of App Service data. If rollback
is necessary, confirm the target App Service and package hash, then deploy the
pre-redesign ZIP using `az webapp deploy --type zip` with the same resource group
and App Service name. Do not reset or force-push Git history.

## Verification

- Python unittest suite: 143 tests on both original `main` and the redesign;
  both runs had the same 7 failures and 7 errors. No additional failing test
  appeared on the redesign. The suite is not fully green.
- Node level-normalization tests: 4 passed.
- Staged deployment package: passed syntax, JSON, allowlist, all-program API,
  Accounting/Finance coverage, import, and design-asset HTTP checks.
- Browser QA: Accounting selection, prerequisite unlock, credit calculation,
  local progress persistence after refresh, English UI, and reset passed in an
  isolated local origin.
- Production: the approved HTML, CSS, motion script, font, and program API
  returned HTTP 200. The live browser rendered the new design and Accounting
  loaded 43 courses, 125 total credits, 38 available, and 5 locked.
- Unauthenticated `/.auth/me` returned HTTP 401 as expected. A signed-in
  Microsoft session was not available for an end-to-end login/logout check.

## Deployment

- Existing resource group: `rg-simple-library-20260703194242`
- Existing App Service: `kau-planner-202607060055`
- Method: Azure CLI OneDeploy ZIP; result `Succeeded`
- Deployment ID: `b4f28071e38e415485b37b639eb1804e`
- Public URL: https://kau-planner-202607060055.azurewebsites.net/

The deployment only updated the existing App Service application package. The
remaining release risk is the pre-existing failing Python tests and the
unverified signed-in Microsoft flow.
