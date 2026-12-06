# Status — Spanish Learning MVP

## Intents
| No. | Name | Status | Est. | Actual | Notes |
|----:|------|--------|-----:|-------:|-------|
| 1   | WorkspaceScaffold     | Done | 1.5h |  | Switched to pnpm 12.18 |
| 2   | FoundryConnection     | Done | 2h   |  | Haiku live; Sonnet deployment pending |
| 3   | DataLayerProfiles     | Done | 1.5h |  | node:sqlite, no native deps |
| 4   | SeedCurriculum        | Done | 2h   |  | 400 words, 47 verbs, 7 topics; awaiting your spot-check |
| 5   | VocabSRS              | Done | 2h   |  | SM-2 + accent-tolerant grading |
| 6   | GrammarDrills         | Done | 2h   |  | AI tip waits on 02; works without it |
| 7   | ConversationTutor     | In Progress | 2h   |  | Code + tests done; live check pending (.env strong → haiku) |
| 8   | PronunciationPractice | Done | 2h   |  | Needs your mic check in Chrome/Edge |
| 9   | PlacementCheck        | Done | 1.5h |  | Adaptive 12-question quiz + manual override |
| 10  | DailySessionLoop      | Todo | 2h   |  | Meets MVP DoD |
| 11  | AzureDeployment       | In Progress | 2h |  | App Service `graysenlanguage` (Linux, Node 24), GitHub Actions |

> Claude may update **Status** column. Human owns **Actual** column.

## Backlog (not yet arranged)
- **Azure deployment** — user has an App Service plan. Recommended: Linux Web App, Node 22 code deploy, `DB_PATH=/home/data/glt.db` (persistent), single instance; HTTPS enables the mic. Web App for Containers also fine with `WEBSITES_ENABLE_APP_SERVICE_STORAGE=true`. Avoid Container Apps/AKS (SQLite on SMB shares). Needs a new intent after the MVP loop.

## Project State
- **Status**: Active
- **Reason**:
- **Revisit trigger**:
