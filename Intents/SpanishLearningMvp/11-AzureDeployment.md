# 11. AzureDeployment

**Goal**: Deploy the app to the existing Azure App Service (`graysenlanguage`, Linux, Node 24) via GitHub Actions.
**Est.**: ≤2 hours
**Dependencies**: 01–09 (deploys whatever is on `main`)

## Steps
- [ ] Server serves the built web app (static files + SPA fallback) alongside `/api`
- [ ] Bundle the server into one file with all dependencies (no `npm install` on Azure)
- [ ] GitHub Actions workflow: pnpm install → lint → test → build → package → deploy (publish profile secret `AZURE_WEBAPP_PUBLISH_PROFILE`)
- [ ] Azure config (user): startup command, app settings (`FOUNDRY_*`, `DB_PATH=/home/data/glt.db`)
- [ ] Decide access protection (App Service Authentication recommended — the app has no login)

## Definition of Done
- [ ] Push to `main` deploys automatically
- [ ] Site loads at the Azure URL; `/api/health` and `/api/ai/status` respond
- [ ] Data persists across restarts (`/home/data`)

## Outcome (fill after Iterate)
- **Actual Time**:
- **Result**:
- **Follow-ups**:
