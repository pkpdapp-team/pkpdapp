# Production Installation Guide

This guide covers deploying PKPDApp in a production environment using Docker containers.

## Get the Code

First clone the repository:

```bash
git clone https://github.com/pkpdapp-team/pkpdapp.git
cd pkpdapp
```

## Environment Configuration

### `.env.prod` File

The configuration of the production application is stored in the `.env.prod` file in the root directory. Edit this file and variables to correspond to your particular setup, in particular make sure `HOST_NAME`, `DATABASE_URL` is set correctly and that `SECRET_KEY` is altered from the default. The variables are described below:

**Core Settings:**

- `DEBUG`: set to 0 for production
- `HOST_NAME`: the host name of the application
- `SECRET_KEY`: a large random string used for cryptographic signing
- `DATABASE_URL`: URL of a postgres database (e.g. postgres://username:password@postgres:5432/postgres). Note that any special characters in the password must be url-encoded. E.g. `postgres://user:p#ssword!@localhost/foobar` should be written as `postgres://user:p%23ssword!@localhost/foobar`.
- `ENABLE_SIGNUP`: set to 'true' to enable user sign up

**LDAP Authentication (Optional):**

The following variables are used for LDAP authentication:

- `AUTH_LDAP_USE`: set to 1 to use LDAP authentication
- `AUTH_LDAP_SERVER_URI`: URI of LDAP server (e.g. ldap://ldap.forumsys.com:389)

For direct binding:

- `AUTH_LDAP_DIRECT_BIND`: set to 1 to bind directly to LDAP server (see [here](https://django-auth-ldap.readthedocs.io/en/latest/authentication.html#direct-bind)
- `AUTH_LDAP_BIND_DN_TEMPLATE`: template for direct binding (e.g. `uid=%(user)s,dc=example,dc=com`)

For search/bind, connecting to the LDAP server either anonymously or with a fixed account and searching for the distinguished name of the authenticating user:

- `AUTH_LDAP_BIND_DN`: distinguished name of an authorized user (e.g. `cn=read-only-admin,dc=example,dc=com`)
- `AUTH_LDAP_BIND_PASSWORD`: password for the authorized user
- `AUTH_LDAP_SEARCH_BASE`: where to perform the search (e.g. `ou=mathematicians,dc=example,dc=com`)
- `AUTH_LDAP_SEARCH_BASE{i}`: additional search bases (optional, `i` can be one of `[2, 3, 4, 5]`). e.g. `AUTH_LDAP_SEARCH_BASE2=ou=scientists,dc=example,dc=com`
- `AUTH_LDAP_SEARCH_FILTER`: search filter based on authenticated username (`uid=%(user)s`)
- `AUTH_LDAP_USER_GROUP`: (optional) authentication will only succeed if user is in this LDAP group (e.g. `cn=user,ou=groups,dc=example,dc=com`). If not set, then any user in the search base will be authenticated.
- `AUTH_LDAP_ADMIN_GROUP`: (optional) user must be in this LDAP group to be a superuser (e.g. `cn=admin,ou=groups,dc=example,dc=com`). If not set, then no user will be a superuser.

**PrediLogin Authentication (Optional):**

The following variables are used for PrediLogin authentication:

- `AUTH_PREDILOGIN_USE`: set to 1 to use PrediLogin authentication
- `AUTH_PREDILOGIN_BASE_URL`: URL of PrediLogin API (e.g. <https://predilogin.example.com/api>)
- `AUTH_PREDILOGIN_API_KEY`: API key for PrediLogin (e.g. `your_api_key_here`)
- `AUTH_PREDILOGIN_ADMIN_GROUP`: user must be in this group to be a superuser (e.g. `admin`)
- `AUTH_PREDILOGIN_USER_GROUP`: authentication will only succeed if user is in this group (e.g. `user`)

When PrediLogin is enabled, the "Share Project" dialog searches the whole PrediLogin directory, not just users who have already logged in. Sharing with someone who has never logged in creates an inactive placeholder user (shown as "not yet logged in"); it becomes a normal user the first time they log in. Every user a project is newly shared with is sent an email, so configure the email settings below (with `EMAIL_HOST` unset, share emails are only printed to the console).

**Email Delivery:**

The app sends email for sign-up verification (when `ENABLE_SIGNUP` is `'true'`; handled by [django-allauth](https://docs.allauth.org/), the user must click the verification link before they can log in) and for project-share notifications. SMTP is configured with the separate variables below, not a single URL. If `EMAIL_HOST` is unset, emails are printed to the console, which is only suitable for development:

- `EMAIL_HOST`: SMTP server host name
- `EMAIL_PORT`: SMTP server port (default `587`)
- `EMAIL_HOST_USER`: SMTP username
- `EMAIL_HOST_PASSWORD`: SMTP password
- `EMAIL_USE_TLS`: use STARTTLS (default `true`; correct for port 587 and most providers including Amazon SES). If this is not set on a port-587 server you will see `530 Must issue a STARTTLS command first`.
- `EMAIL_USE_SSL`: use implicit SSL instead, for port 465 (default `false`). Only one of `EMAIL_USE_TLS`/`EMAIL_USE_SSL` may be true.
- `DEFAULT_FROM_EMAIL`: the "from" address used for verification and project-share emails

The base URL that the verification link redirects back to is derived automatically from `HOST_NAME` (`https://<HOST_NAME>` in production). Set `FRONTEND_BASE_URL` only if you need to override this, e.g. when the frontend is served from a different host. The CSRF trusted origin is likewise derived from `HOST_NAME`; `CSRF_TRUSTED_ORIGINS` only needs setting to add extra origins.

**Social Login (Optional):**

Users can also sign up / log in via Google or GitHub. Register an OAuth app with each provider and set the following. The OAuth redirect (callback) URIs to register with the provider are `<host>/accounts/google/login/callback/` and `<host>/accounts/github/login/callback/`. Leave the variables unset to disable a provider.

- `GOOGLE_OAUTH_CLIENT_ID` / `GOOGLE_OAUTH_CLIENT_SECRET`: Google OAuth credentials
- `GITHUB_OAUTH_CLIENT_ID` / `GITHUB_OAUTH_CLIENT_SECRET`: GitHub OAuth credentials

**Chatbot / LLM (Optional):**

The chatbot feature uses an LLM via [Portkey] as a gateway. Set the following variables to enable it:

- `VITE_ENABLE_CHATBOT`: set to `true` to show the chat button in the UI
- `CHATBOT_BASE_URL`: base URL of the Portkey (or compatible OpenAI-API) gateway
- `PORTKEY_API_KEY`: Portkey API key
- `CHATBOT_MODEL`: model identifier for the chat (required)
- `CHATBOT_SMALL_MODEL`: cheaper model for small tasks such as conversation titles and summaries (optional, defaults to `CHATBOT_MODEL`)
- `CHATBOT_MONTHLY_SPEND_LIMIT` (optional): per-user spend limit in USD per calendar month (UTC). Leave blank for no limit.
- `CHATBOT_PRICING_PROVIDER` (optional): provider name used to look up the model's price from [Portkey's public pricing API](https://portkey.ai/docs/product/model-catalog/portkey-models) (default `openai`). Any `@provider-slug/` prefix on `CHATBOT_MODEL` is stripped for the lookup.
- `CHATBOT_INPUT_PRICE_PER_MTOK`, `CHATBOT_CACHED_INPUT_PRICE_PER_MTOK`, `CHATBOT_OUTPUT_PRICE_PER_MTOK` (optional): override the model price in USD per 1M tokens, e.g. if Portkey has no price for the model or the pricing API is unreachable.
- `CHATBOT_SMALL_INPUT_PRICE_PER_MTOK`, `CHATBOT_SMALL_CACHED_INPUT_PRICE_PER_MTOK`, `CHATBOT_SMALL_OUTPUT_PRICE_PER_MTOK` (optional): the same for `CHATBOT_SMALL_MODEL`.

**Chatbot document search (Optional):**

Lets the chatbot search documents stored in a [Qdrant](https://qdrant.tech) database. Enabled when `QDRANT_URL` and `CHATBOT_EMBEDDING_MODEL` are set.

- `CHATBOT_EMBEDDING_MODEL`: embedding model identifier on the gateway
- `QDRANT_URL`: Qdrant server URL (set by `docker-compose.qdrant.yml`)
- `QDRANT_API_KEY` (optional): Qdrant API key
- `DOCUMENT_UPLOAD_MAX_BYTES` (optional): the largest PDF a user can upload to a project, 50 MB by default (nginx allows 55 MB; raise `client_max_body_size` in `nginx.default.template` with it)
- `URL_FETCH_MAX_BYTES` (optional): the largest web page the server fetches, 20 MB by default
- `URL_FETCH_TIMEOUT` (optional): seconds to wait for a site, 20 by default
- `URL_FETCH_ALLOWED_HOSTS` (optional): comma separated host names that may be fetched although they resolve to a private address. Leave it empty in production; see [Web pages](#web-pages)

### Frontend Environment Variables

The frontend is configured with a number of `VITE_` variables that are baked into the React build. **For the production Docker build, set these in the root `.env.prod` file** — the Dockerfile copies `.env.prod` to `frontend-v2/.env` before `yarn build`, so `.env.prod` is the single source of truth. (`frontend-v2/.env` is used only for local development outside Docker.)

- `VITE_APP_ROCHE`: set to true to enable Roche branding
- `VITE_APP_HELP_URL`: url of help page shown on login
- `VITE_APP_GEM_URLS`: JSON array of external "Gem" link URLs shown in the Gems dropdown menu (e.g. `["https://example.com/a", "https://example.com/b"]`). Must be a non-empty array of the same length as `VITE_APP_GEM_TEXTS`; each URL is paired with the text at the same index. Leave unset (or provide a mismatched/invalid value) to hide the Gems button.
- `VITE_APP_GEM_TEXTS`: JSON array of display labels for the Gem links (e.g. `["Gem A", "Gem B"]`), paired by index with `VITE_APP_GEM_URLS`. Must be the same length as `VITE_APP_GEM_URLS`.
- `VITE_APP_GA_ID`: Google Analytics ID to enable analytics.
- `VITE_ENABLE_SIGNUP`: set to true to enable user sign up (should match the backend `ENABLE_SIGNUP`)
- `VITE_APP_ACK_TXT`: Acknowledgment text for login and signup pages
- `VITE_ENABLE_CHATBOT`: set to `true` to show the chatbot button (requires backend chatbot config above)
- `VITE_ENABLE_POPULATION_PARAMETERS`: set to `true` to enable population parameters.

## SSL Certificate

The application's nginx terminates TLS on port 443. There are two supported ways to provide the certificate. Both use the same images and config; they differ only in where the certificate files come from.

### Option 1: Supply your own certificate (manual)

Place your certificate and key in a `.certs/` directory in the repository root (create it if needed), named `pkpdapp.crt` and `pkpdapp.key`. This is the default — no extra flags are needed when running the stack. To renew, replace the files and reload nginx (`docker compose exec app nginx -s reload`) or restart the container.

### Option 2: Automatic Let's Encrypt certificates (certbot)

This obtains and auto-renews a free certificate from Let's Encrypt using `certbot` on the host, with the app's nginx serving the ACME challenge over port 80. Use the `docker-compose.certbot.yml` override.

Prerequisites:

- A real domain name set as `HOST_NAME` in `.env.prod`, with a DNS A-record pointing at the server's public (Elastic) IP.
- Ports **80 and 443** open to the internet in the security group (port 80 is required for the ACME challenge and the HTTP→HTTPS redirect).
- `certbot` installed on the host (`sudo dnf install -y certbot` on Amazon Linux, `sudo apt install -y certbot` on Ubuntu).

Note on `HOST_NAME`: the running app reads it from `.env.prod`, so you do **not** need it in your shell for `docker compose` to bring up the stack correctly. However, the one-off `openssl` and `certbot` commands in the bootstrap below use `${HOST_NAME}` as a host shell variable, so export it once in the shell you run them from (matching the value in `.env.prod`):

```bash
export HOST_NAME=your-domain.example
```

First-time bootstrap. There is a chicken-and-egg problem: nginx needs *some*
certificate to start its 443 block, but the certbot override points nginx at
`/etc/letsencrypt/live/${HOST_NAME}/`, which does not exist until the cert has
been issued. So the **first boot must use the base compose only** (which reads
the default `.certs/` path), where we place a throwaway self-signed cert. Only
after the real cert exists do we switch to the certbot override.

```bash
mkdir -p certbot-webroot .certs
# Throwaway self-signed cert so nginx can boot the first time, at the DEFAULT
# cert path (.certs -> /etc/ssl/pkpdapp), i.e. NOT the certbot override path:
openssl req -x509 -nodes -newkey rsa:2048 -days 1 \
  -keyout .certs/pkpdapp.key -out .certs/pkpdapp.crt \
  -subj "/CN=${HOST_NAME}"

# nginx runs inside the container as the non-root www-data user, and a bind
# mount preserves the host file permissions. openssl creates the key 0600
# (owner-only), so make it readable or nginx cannot start ("permission denied"
# reading pkpdapp.key):
chmod 644 .certs/pkpdapp.crt .certs/pkpdapp.key

# Start with the BASE compose only, so nginx uses the self-signed cert above
# and answers on port 80 for the ACME challenge:
docker compose up -d

# Issue the real certificate via the webroot challenge. The deploy hook
# (certbot-deploy-hook.sh) makes the new key readable by the container's nginx
# group and reloads nginx; it re-runs automatically on every future renewal:
sudo certbot certonly --webroot -w ./certbot-webroot -d "${HOST_NAME}" \
  --deploy-hook "$(pwd)/certbot-deploy-hook.sh"

# Now that /etc/letsencrypt/live/${HOST_NAME}/ exists, switch to the certbot
# override so nginx reads the real Let's Encrypt cert. The self-signed files in
# .certs are no longer used (you may delete them):
docker compose -f docker-compose.yml -f docker-compose.certbot.yml up -d
```

Why the deploy hook is needed: certbot writes the private key root-only, but the
container's nginx runs as `www-data`, so without adjusting permissions nginx
cannot read the Let's Encrypt key (the same "permission denied" problem as the
self-signed key above). [certbot-deploy-hook.sh](../certbot-deploy-hook.sh)
grants the container's group read access (group-only, not world-readable) and
reloads nginx.

Auto-renewal: certbot installs a systemd timer (or cron) that runs `certbot renew` twice daily; renewals reuse the `--deploy-hook` recorded above, so the permissions are re-applied and nginx is reloaded automatically. To be explicit you can add a cron entry instead:

```cron
0 3 * * * certbot renew --quiet --deploy-hook "/path/to/repo/certbot-deploy-hook.sh"
```

Verify with `sudo certbot renew --dry-run`.

## PostgreSQL Database

The application uses a PostgreSQL database. You should supply your own database and set the `DATABASE_URL` variable in the `.env.prod` file appropriately.

## Document Search

Run Qdrant with the `docker-compose.qdrant.yml` override, or set `QDRANT_URL` to an external server.

Loading the shared documents takes two steps: chunking the PDFs, which is slow and best done on a development machine, and ingesting the chunks, which embeds them into Qdrant on the server.

### Chunking the PDFs

Work from the `pkpdapp/` folder, in the app's Python environment (docling is in `requirements.txt`, with the CPU build of torch; for a GPU, install a CUDA build of torch on top). Put the PDFs in `documents/pdfs/` and run:

```bash
python manage.py documents chunk
```

Reading the PDFs is the slow step. Each PDF is read once and the result is kept in `documents/docling/`, so a PDF that already has one is skipped. The chunks of all documents are rebuilt from there on every run, which is fast, and written to `documents/chunks.jsonl`, one chunk per line. The `documents/` folder is ignored by git (except its README) and excluded from the Docker build.

To add a PDF later, read only the new one; `chunks.jsonl` is still rewritten with the chunks of all documents:

```bash
python manage.py documents chunk ../documents/pdfs/new.pdf
```

Other options: `--formulas` reads formulas as LaTeX (slow), and `--pdf-dir` and `--work-dir` use other folders. See `documents chunk --help`. The chunking itself is `pkpdapp/pkpdapp/utils/document_chunking.py`, which the app also uses for the PDFs that users upload to a project, so both make the same chunks.

### Ingesting the chunks

Copy `chunks.jsonl` and the original PDFs to `./documents/` on the server (`chunks.jsonl` and `pdfs/`; the `docling/` folder is only a cache and is not needed) and load them. Only the server needs access to the gateway and Qdrant, because the embedding happens there. The PDFs are copied into the app's media volume so the chatbot can link its citations to them, so every file named in the chunks must be in the `--pdfs` folder:

```bash
docker compose exec app python manage.py documents ingest /documents/chunks.jsonl --pdfs /documents/pdfs
```

The PDFs are recorded as shared documents (ingesting again replaces them). `documents delete` and `documents switch` leave them alone.

Each ingest creates a new collection, makes it live and keeps the older ones, so you can switch back. To add new PDFs to the live collection instead, embedding only the new and changed chunks, add `--add`.

To tell the collections apart, give a new one a tag, e.g. `--tag three-pdfs`. `documents list` shows the tags, and `switch`, `delete` and `--add --collection` accept a tag in place of the collection's name.

Manage the collections with:

```bash
docker compose exec app python manage.py documents list
docker compose exec app python manage.py documents switch <collection>
docker compose exec app python manage.py documents delete --old
```

### Project uploads

Users can upload a PDF to a project, and the chatbot then searches it before the shared documents. The app reads the PDF (with [docling](https://github.com/docling-project/docling), which takes from seconds to minutes) and embeds its chunks in a separate Qdrant collection, `pkpdapp_project_documents`, in a background thread of the web process. Uploads are not part of the shared collections, so `documents ingest` and `documents switch` never lose them. A document shows as `processing` until it is searchable, and as `failed`, with a reason, if it could not be read or embedded; the user can retry it.

Deleting a document or its project removes its chunks. `documents list` also shows the project collection.

The chunks of a collection are embedded with one embedding model. If you change `CHATBOT_EMBEDDING_MODEL` (e.g. for a new shared collection), project documents embedded with the old model are skipped by the search until you embed them again:

```bash
docker compose exec app python manage.py documents rebuild-projects
```

Project documents are not searchable while this runs. A document that cannot be rebuilt is marked `failed`, so its owner can retry it; if the command is interrupted, run it again, which re-reads the PDFs of any document left without chunks.

When the server starts, `start-server.sh` runs `documents cleanup`. It marks uploads that were still processing as failed, because a restart stops their processing, and removes the chunks of project documents that no longer exist. It never stops the server from starting. You can run it yourself at any time.

### Web pages

A user can also add a web page to a project by its address, and an administrator can add pages to the shared documents. The server fetches the page, keeps its HTML as the document's file, and chunks it like a PDF with docling. A page is a snapshot of when it was fetched; "Refresh page" in the document's menu fetches it again and replaces its chunks (a page that is unchanged is not embedded again, and a page that cannot be fetched keeps the content it had, with the reason shown). The chatbot cites a page by its own address.

Because the server fetches addresses given by users, and it can reach the database, Qdrant and the cloud metadata service, `pkpdapp/pkpdapp/utils/safe_fetch.py` only fetches public addresses: http and https on ports 80 and 443, no credentials in the address, no address that resolves to a private, loopback, link-local or reserved address (checked when the connection is opened, so a name that changes its answer is caught, and again for every redirect), at most 5 redirects, a size and time limit, html and pdf only, and no proxy. It sends a `User-Agent` naming PKPDApp and obeys `robots.txt`. Pages that need JavaScript to show their text, or a login, give no usable text and fail.

To add pages to the shared documents, name them when chunking (`documents/urls.txt` has one address per line; `#` starts a comment) and ingest as before; the fetched pages are kept in `documents/pages/`, which `ingest` reads from `--pages` (copy it to the server like `pdfs/`):

```bash
python manage.py documents chunk --urls-file ../documents/urls.txt
docker compose exec app python manage.py documents ingest /documents/chunks.jsonl --pdfs /documents/pdfs --pages /documents/pages
```

To fetch the shared pages again and update the live collection with the ones that changed, run this on the server, e.g. from cron:

```bash
docker compose exec app python manage.py documents refresh-urls
```

It embeds only the changed chunks and removes the chunks a shorter page no longer has. Name one or more addresses to refresh only those.

See `python manage.py documents <action> --help` for the options of each action, e.g. `documents ingest --help`.

## Help Pages & Tutorials

To add tutorial videos to the application, you will need to create a csv file with the following columns (the first line of the csv file should be the column names):

- `Title`: title of the video
- `Type`: tab in which the video will be displayed (either `Tutorial X` where `X` is a number, `Project`, `Drug`, `Model`, `Trial Design`  or `Simulation`)
- `Link`: link to the video
- `Keywords`: keywords associated with the video (optional)

This file should be placed in the `pkpdapp/static/` directory and named `tutorial_videos.csv`.

To link to an external help page url, set the `VITE_APP_HELP_URL` variable in the `.env.prod` file to the url of the help page.

## Docker Deployment

The application is deployed using docker containers and docker-compose, so you will need to install these.

### Build the Containers

To build the containers, run the following command in the root directory of the repository. This runs a script that builds the containers (using `docker compose build`):

```bash
./build.sh
```

### Run the Application

Run the container in the foreground with:

```bash
docker compose up
```

To leave it running in the background, use `docker compose up -d`.

If you are running the bundled PostgreSQL database (see the PostgreSQL section) and/or automatic Let's Encrypt certificates (see the SSL Certificate section), layer the corresponding override files, e.g.:

```bash
docker compose -f docker-compose.yml -f docker-compose.postgres.yml -f docker-compose.certbot.yml up -d
```

For document search, also add `-f docker-compose.qdrant.yml` (see the Document Search section).
