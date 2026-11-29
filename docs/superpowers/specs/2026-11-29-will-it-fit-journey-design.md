# Will It Fit journey and account upgrade

The owner requests a further full UI upgrade, reliable saved progress and accounts, and has selected one login across the arcade. Implementation and publishing continue under their existing direction to build and deploy the game.

## Experience

Keep the original travel illustrations and readable packing rules. Add a full journey home with a scenic next departure, a single Continue action, progress statistics, destination cards, daily departure, and earned milestones. Use generous type, clear hierarchy, tactile cards and accessible mobile navigation. Packing gets a focused screen with Home, Passport and save status readily available. Shared puzzle links still open the requested puzzle directly.

The passport becomes a journey view with chapter progress, real trip names, stars, stamps and clear unlock conditions. Earned milestones derive from completed play, never invented player activity. No extra currencies, advertising, purchases or tracking are part of this release.

## Saves and identity

Guest play starts immediately. Existing `will-it-fit-v1` saves and old challenge links migrate without losing records or a valid partial bag. Save status must tell the truth about local success, storage denial, offline operation and server failures. Keep a recoverable previous local snapshot and offer a versioned downloadable backup with validated preview and an explicit restore action.

Use existing Hawker Rush usernames/passwords as arcade credentials. Add shared account route aliases to the existing server and store Will It Fit progress in a new game-scoped table. Hawker Rush's old routes, tokens and progress table stay compatible. Do not provision any new service. Never put credentials in URLs, backups, logs or source.

Cloud writes use revisions with atomic conflict checks. Merge best completion records from both devices. An in-progress bag must be chosen intentionally when both devices have a different partial bag; explain both options and retain the unchosen one as a backup. Keep guest and signed-in local saves separate. Logging out returns the guest save. Switching accounts cannot upload the previous account's progress. Offline changes stay local and retry on reconnect; expired sessions request sign-in while preserving progress.

Provide signup, sign-in, sign-out, password change and deletion with clear cross-game wording. Deletion removes saves for both games and requires password plus confirmation. Do not require accounts to play.

## Approaches

1. Improve browser saves and add backup only. Useful but cannot meet the owner's cross-device account request.
2. Extend the existing arcade account service with isolated per-game saves. Selected because the owner wants one login and an operating service already exists.
3. Introduce a managed authentication/database provider. Adds an unnecessary migration, provider dependency and new resources.

## Verification and boundaries

Test save migration, corruption, denied storage, restored placements, best-record merge, account isolation, simultaneous revision writes, failed requests and account deletion. Use browser QA for guest play, home navigation, account flows, backup export/restore, offline save recovery and existing links. Run the complete arcade Node suite and backend Python suite. Check small phone and desktop screenshots. Release backend compatibility before frontend and verify the public build. Browser emulation does not establish physical phone or native OS share-sheet coverage. Commercial revenue is not established by polish.
