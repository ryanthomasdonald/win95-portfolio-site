# Deploying the site

| Stage | Where | How it gets there |
| --- | --- | --- |
| Dev | your computer | `cd site && npm run dev` |
| Test | https://test.ryanthomasdonald.com (password) | automatically, on every push to `main` |
| Production | https://ryanthomasdonald.com | the same files, once you approve the run in GitHub |

`.github/workflows/deploy.yml` runs it; `deploy.sh` uploads; `check.sh` then asks the site
whether it is really serving the new build. **Both deploys are off until you switch them on.**
Every push to any branch is still type-checked and built.

## Setting up the test site

1. **Bluehost: SSH.** Websites > Manage Site > **Files & Access** > SSH > **Manage**
   ([Bluehost's guide](https://www.bluehost.com/help/article/am-ssh-access)). Under "Connect over SSH", turn
   on **Shell Access**; note the user name and IP address shown there. The port is 2222 on shared hosting
   according to one Bluehost guide and 22 according to others: step 4 settles it.
2. **A key just for deploys**, made on your computer. It can't have a passphrase, since nobody is
   there to type it:

   ```bash
   ssh-keygen -t ed25519 -N "" -C "github deploy" -f ~/.ssh/win95_deploy
   ```

   If Bluehost refuses it, use `-t rsa -b 4096` in place of `-t ed25519`.
3. **Give Bluehost the public half:** on the same SSH page, Manage SSH Keys > **Add SSH Key**, and paste the
   contents of `~/.ssh/win95_deploy.pub`. (In cPanel instead: Security > SSH Access > Manage SSH Keys >
   Import Key, then **Authorize** it.)
4. **Try it.** This should print the account's home folder, then rsync's version, which the deploy needs:

   ```bash
   ssh -i ~/.ssh/win95_deploy -p 2222 USER@IP 'pwd; rsync --version | head -1'
   ```

5. **The server's identity**, so GitHub only ever talks to that same server (use the port that worked in step 4):

   ```bash
   ssh-keyscan -p 2222 IP
   ```

6. **The test subdomain.** cPanel > Domains > **Create a New Domain**: `test.ryanthomasdonald.com`, with "Share
   document root" **unticked** ([Bluehost's guide](https://www.bluehost.com/help/article/subdomains)). Note its
   folder, and check that https://test.ryanthomasdonald.com opens without a certificate warning.
7. **GitHub > Settings > Secrets and variables > Actions > Secrets.** Never put these in the repo or a chat:

   | Secret | Value |
   | --- | --- |
   | `SSH_HOST` | the IP address (or host name), exactly as used in step 5 |
   | `SSH_USER` | the account's user name |
   | `SSH_PORT` | only if it isn't 22 |
   | `SSH_KNOWN_HOSTS` | everything step 5 printed |
   | `SSH_PRIVATE_KEY` | the whole of `~/.ssh/win95_deploy` (the file without `.pub`) |
   | `TEST_PATH` | the test subdomain's folder, e.g. `public_html/test` |
   | `TEST_PASSWORD` | a password you choose for the test site; the user name is `preview` |

8. **The Variables tab** next to it: `DEPLOY_TEST` = `on`. To show a branch on the test site before it is
   merged, also set `TEST_BRANCH` to its name; delete that variable to go back to `main`.

The next push deploys, or use Re-run all jobs on the last run (repository > Actions).

## Switching production on (at launch)

1. Take a full backup of the hosting account.
2. GitHub > Settings > Environments > `production`: tick **Required reviewers** and add yourself.
   The deploy refuses to run without this.
3. Add the secret `PROD_PATH`: the main site's folder, usually `public_html`.
4. Remove `TEST_BRANCH`, then set the variable `DEPLOY_PROD` = `on`.

From then on each push to `main` goes to test, and waits. Open the run, choose **Review deployments**,
and approve to go live.

**Going back:** open the older run and re-run its "Deploy to production" job: it uploads that run's own
files again. They are kept for 90 days.

## What a deploy does and doesn't touch

- It adds and replaces the site's files, and removes only files an earlier deploy put there. Other
  folders, sites and email in the account are left alone.
- On the first deploy to a folder, files it replaces are copied to
  `~/.site-deploy/<test or production>/replaced-<time>/` on the server. Old pages it doesn't replace stay
  where they are, still reachable, until you remove them.
- That includes an existing `.htaccess`. If the old one held settings another part of the account needs
  (a PHP version, for instance), copy those lines into `site/public/.htaccess`.
- It refuses to run if the build holds Quake's commercial files.
