# Public entry and authentication browser acceptance

The actual Marketing homepage's **Get started → Account Success** entry was exercised with isolated Marketing, Web and Platform applications. A generated loopback identity issuer supplied synthetic verification. Actual Gateway first-workspace provisioning, work-profile admission, invitation handling and Tenants SQLite storage supplied the application lifecycle.

The public CTA retains `entry_domain=account-success` and `/workspace/work/account-success/dashboard`. It does not silently become a Console signup link. After verification, the real profile owner admits and persists the permitted `cs-manager` / `account-success` preference. The browser waits for the actual **Bring your workspace to life** panel and its Business profile, Connect a source and First data steps. Business settings and sources remain unavailable in this fixture; no completed setup or provider data is invented.

The separate existing verified Platform handoff then selects the same created organization and reaches Integrations. The combined run also exercises invitation review and acceptance, return to the same Work reference, current-session renewal, wrong-email account switching, changed invitation review, failed membership readback with retry, expired invitation denial and expired session recovery. All **10 groups passed**, with zero browser page errors. No credential is transported in the destination URL or localStorage. See the [auth receipt](marketing-auth-entry-browser.json).

The complete existing Marketing Playwright suite initially passed 44 of 48 tests. Four assertions described superseded behavior: five gallery tabs, apex redirects to the solution directory, signup hints on waitlist-only pages, and a now-ambiguous capture caption/old enlarge label. Their three files now assert the actual three labeled captures, canonical bounded Web entry and explicit availability without weakening keyboard, dialog, responsive or return-intent checks. The focused rerun passed **20/20**, covering all four corrections; the remaining **28 tests** passed in the full run. No skipped or flaky tests were reported. This includes the existing public-page accessibility checks and interest-form failure/acknowledgement fixtures. See the [public suite receipt](marketing-browser.json).

Reproduce with Node 22 and the installed workspace dependencies:

```sh
node scripts/verification/marketing-browser.mjs /absolute/public-evidence
node scripts/verification/auth-entry/run.mjs /absolute/auth-evidence --marketing-entry
```

Both runners use disposable source copies without environment files, scrub credentials and block external browser/server destinations. Existing form responses are mocked, and hosted Neon verification, delivery, provider intake, real customer data and publication are outside this proof. No production configuration, secret, account, paid CI or deployed application changed in this tranche.
