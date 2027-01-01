# Grahaved on Render — free testing

The repository's `render.yaml` defines two **Free** web services and a shared `grahaved-testing` environment group. It does not create a paid service or a database. Render Free instances are intended for testing; review usage limits in your workspace before deploying. This configuration is prepared for deployment; actual service creation and live verification still require access to the Render account.

## Deploy the Blueprint

The current AGPL/source-offer changes are on `dev` and have not been deployed.
The Blueprint still targets `main`, which is intentionally unchanged. Do not
assume an older main-branch build contains this source offer. A future,
separately authorized release must deploy the reviewed licensing changes and
matching frontend/API commit. Follow [AGPL release instructions](AGPL_RELEASE.md)
and verify source downloads before opening that release to users.

1. Verify the chosen AGPL source offer documented in the README before activating a public service. The project now selects AGPL rather than a paid Swiss professional licence. Free hosting does not remove the source/notice obligations, and this configuration does not itself certify a live deployment.
2. Open [Deploy Grahaved to Render](https://render.com/deploy?repo=https%3A%2F%2Fgithub.com%2Fallguide4me-Badri%2FKundali-prj-122026). Alternatively, use **New > Blueprint** in the dashboard and select `allguide4me-Badri/Kundali-prj-122026`, branch `main`, Blueprint path `render.yaml`.
3. If Render requests GitHub authorization, allow access to this repository. Review the proposed services and verify **Free** for both `grahaved-api` and `grahaved-web` before confirming. If Render prompts for payment or a paid compute plan, stop and review rather than upgrading.
4. Wait for both builds to finish. Open `grahaved-web` using the actual `onrender.com` URL shown in its dashboard. Names may receive a suffix; do not guess the service URL.
5. Generate a birth chart and verify that all nine grahas populate. Select each chart layout and test an invalid timezone and a DST overlap to confirm that errors remain visible.

The Environment Groups page manages shared settings; it does not deploy a website on its own. The Blueprint creates `grahaved-testing` with `TZ=UTC` and links both services automatically. There are no API keys or database credentials required by the current app.

## Service settings

| Setting | Calculation API | Next.js dashboard |
| --- | --- | --- |
| Runtime | Python 3.11.9 | Node 22.17.0 |
| Root directory | Repository root | `frontend` |
| Build | `pip install -r requirements.lock.txt` | `npm ci --include=dev && npm run build` |
| Start | `python -m uvicorn app.main:app --app-dir backend --host 0.0.0.0 --port $PORT` | `npm run start` |
| Health check | `/api/v1/health` | `/api/health` |
| Compute plan | Free | Free |

Next.js listens on `0.0.0.0` and uses Render's `PORT` environment variable. It must be a **Web Service**, because `/api/positions` runs on the server; a static-site export will not work.

`BACKEND_URL` is populated from the API service's `RENDER_EXTERNAL_URL`. The frontend uses the API's public HTTPS URL because Free web services cannot receive private-network traffic. The browser sends requests to the frontend's same-origin `/api/positions` proxy, so no public browser-side backend URL or CORS configuration is needed.

If the Blueprint fails to populate `BACKEND_URL`, copy the actual API `https://….onrender.com` address from its dashboard to **grahaved-web > Environment > BACKEND_URL**, then save and deploy. Do not include `/api/v1` in the value. The proxy reports a clear configuration error if the variable is absent on Render.

## Free-plan behavior

- An idle Free service spins down after 15 minutes. Waking it can take about a minute. The frontend and API can each need to wake up. The proxy permits a 90-second upstream request, and shows a retry message if Render returns a startup page instead of JSON.
- Render currently allocates 750 Free instance hours per workspace per month, shared across Free services. Two services running continuously would exceed that allowance; testing with normal idle periods uses less. Review bandwidth and build-minute usage too; Free compute does not make every kind of usage unlimited.
- Filesystems are ephemeral. The current app does not save birth details, so no persistent disk or database is required for this testing increment.
- No paid upgrade is configured. Revisit compute, storage, traffic and licensing requirements when you decide to launch commercially.

## Attach grahaved.com later

First verify the app on Render's provided URL. Then add `grahaved.com` under **grahaved-web > Settings > Custom Domains**. Use the DNS records Render supplies with your domain registrar and return to Render to verify them. Render provisions HTTPS after DNS verification. The registrar is not yet identified; no DNS changes have been made by this configuration.

## Validation completed locally

Run the calculation suite with `.\.venv\Scripts\python -m pytest -q`, and from `frontend` run `npm test` and `npm run build`. The proxy tests cover upstream success, validation errors, malformed JSON, missing Render configuration, and non-JSON cold-start responses. Deployment success still needs confirmation from Render build logs, live health checks and a calculation through the deployed frontend.

References: [Blueprint specification](https://render.com/docs/blueprint-spec), [Next.js hosting](https://render.com/docs/deploy-nextjs-app), [FastAPI hosting](https://render.com/docs/deploy-fastapi), [Free-plan limits](https://render.com/docs/free), [private networking](https://render.com/docs/private-network), and [custom domains](https://render.com/docs/custom-domains).
