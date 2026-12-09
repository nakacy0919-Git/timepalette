# Dual game transport — staged rollout
Both workers use SQLite-backed Durable Objects. A room remains an independent object.
The WebSocket is authenticated using the room credential in a subprotocol header, never a URL.
Only an invalidation message is pushed; HTTP requests retain the existing role-specific authorization and state.
With a connected socket, the safety poll is every 30 seconds; on disconnect, the existing polling cadence resumes.
Do not log Sec-WebSocket-Protocol or authorization headers. The current team limits are unchanged (8); larger sessions and image delivery are separate work.

## Deployment gates
1. Run the World Games QA workflow, then use Wrangler dev to exercise actual socket upgrade, reconnect, concurrent answers, expiration, cross-origin rejection, and room isolation on both workers.
2. In Cloudflare configure a scoped deployment credential through the dashboard or local Wrangler login. Never commit the credential. Deploy the new Journey worker with JOURNEY_ENABLED=true and JOURNEY_ALLOWED_ORIGINS set to exact production/QA site origins. Set up rate limiting for room creation and join; verify shared free-plan usage before exposure. Existing Battle worker has workers_dev=false; configure its authorized custom route or explicitly enable a workers.dev route. Preserve existing Battle creation secret and set BATTLE_ENABLED=true and BATTLE_ALLOWED_ORIGINS to approved origins. Do not expose the creation secret in a VITE variable.
3. Confirm each /health endpoint returns ok:true with the approved Origin, then test a host and guest on separate networks. Verify WebSocket status 101, role security, and fallback. No active Journey room should be migrated mid-game.
4. Set VITE_WORLD_JOURNEY_API_URL and VITE_WORLD_BATTLE_API_URL to the verified HTTPS worker base URLs in the intended Vercel environment and rebuild. The browser communicates directly with Cloudflare. Without the Journey variable, the old Vercel route stays active. Without the Battle variable, online Battle remains hidden.
5. After a successful preview and load test, promote to production. Roll back by restoring the previous Vercel deployment or removing the Journey variable and rebuilding. Keep the legacy API until existing rooms expire. Never silently switch a live room between backends.

No Cloudflare credentials or live endpoint are supplied in this branch; no production routing is changed by committing it.

## Independent CI and first staging deployment

The Cloudflare game transport readiness workflow runs on pushes to the feature branch. It tests the room reducers, role views, signal URL/authentication and bundles both Workers with Wrangler dry-run without credentials. It does not override any failing full-site QA.

To upload isolated staging Workers from an authenticated local shell, install dependencies with `npm ci`, then run `bash scripts/stage-cloudflare-games.sh` with CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN supplied securely in the environment. The script creates only the two named staging Workers, disabled by default; it does not modify the existing Worker names or production Vercel routing. A GitHub Actions manual deployment job is also available once its workflow is present on the default branch; configure the protected cloudflare-staging environment with these two secrets and run the workflow with stage enabled. Never paste the token into chat or commit it.

After staging upload, set exact approved test origin(s), configure a separate strong Battle creation secret via the dashboard, confirm free-tier capacity and put abuse/rate controls in place before enabling. Complete live HTTP + WebSocket tests, then review full QA failures and only deploy the approved production configuration. The two staging URLs are not production endpoints.
