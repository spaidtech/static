# dockpilot-static-demo (NexusFlow)

A self-contained, production-ready static SaaS landing page for **NexusFlow** built with HTML5, CSS3, and Vanilla JavaScript, packaged with Nginx Alpine for testing deployments on **DockPilot**.

- **Zero backend / zero database / zero build step**
- **Zero environment variables required**
- **Zero external image or API dependencies** (all SVG illustrations and icons are local)
- **Serves on port `80`** inside Docker with a `/health` endpoint

---

## Project Structure

```text
static/
├── assets/
│   ├── architecture-diagram.svg
│   └── logo.svg
├── .dockerignore
├── Dockerfile
├── index.html
├── nginx.conf
├── README.md
├── script.js
└── style.css
```

---

## 1. Run Locally (Without Docker)

Because this project has no build step, you can serve the directory directly with any static file server:

### Using Python
```bash
cd D:\hillborn\demo\static
python -m http.server 8080
```
Open `http://localhost:8080` in your browser.

### Using Node.js
```bash
cd D:\hillborn\demo\static
npx --yes serve -l 8080 .
```

---

## 2. Build the Docker Image

```bash
cd D:\hillborn\demo\static
docker build -t dockpilot-static-demo:latest .
```

---

## 3. Run the Docker Container

```bash
docker run -d \
  --name dockpilot-static-demo \
  -p 8080:80 \
  dockpilot-static-demo:latest
```

Then visit:
- Website: `http://localhost:8080`
- Health check: `http://localhost:8080/health` (returns `200 ok`)

Stop and clean up when finished:
```bash
docker stop dockpilot-static-demo
docker rm dockpilot-static-demo
```

---

## 4. Deploy Through DockPilot

1. Push this directory (`D:\hillborn\demo\static`) to a Git repository accessible by your DockPilot instance (or point DockPilot to this local/remote repository).
2. In DockPilot, create a new **Service / Application** using **Dockerfile** build mode.
3. Configure the service using the recommended settings below and trigger a deployment.
4. Once DockPilot finishes building the `nginx:1.27-alpine` image and routing traffic to container port `80`, open the assigned domain or port in your browser.

---

## 5. Suggested DockPilot Service Configuration

| Setting | Recommended Value |
| :--- | :--- |
| **Service Name** | `dockpilot-static-demo` |
| **Build Type** | `Dockerfile` |
| **Context / Root Directory** | `.` (or path to `static` if in a monorepo) |
| **Dockerfile Path** | `Dockerfile` |
| **Container Port** | `80` |
| **Public Port / Domain** | Any available domain or host port mapped to `80` |
| **Health Check Path** | `/health` (or `/`) |
| **Environment Variables** | None required |
| **Persistent Volumes / DB** | None required |
| **Replicas** | `1` (stateless; safe to scale horizontally) |

---

## 6. Post-Deployment Verification Checklist

### Automated HTTP Checks
```bash
# 1. Verify health endpoint returns HTTP 200 and "ok"
curl -i http://<YOUR_DEPLOYED_HOST>/health

# 2. Verify main HTML page loads with HTTP 200
curl -I http://<YOUR_DEPLOYED_HOST>/

# 3. Verify local SVG assets and stylesheets load cleanly
curl -I http://<YOUR_DEPLOYED_HOST>/style.css
curl -I http://<YOUR_DEPLOYED_HOST>/script.js
curl -I http://<YOUR_DEPLOYED_HOST>/assets/logo.svg
curl -I http://<YOUR_DEPLOYED_HOST>/assets/architecture-diagram.svg
```

### Interactive Browser Checks
1. **Responsive Navbar & Mobile Menu**: Resize viewport under `768px`, open/close the hamburger menu, and verify `Escape` closes it.
2. **Product Showcase Tabs**: Switch between `Workflow Studio`, `Live Telemetry`, and `Architecture & Policy`, and click **Run Test Flow** to verify step animation.
3. **Pricing Billing Toggle**: Toggle between `Monthly` and `Annual` (`Save 20%`) and click a plan button to confirm it scrolls to `#contact` and pre-selects that tier.
4. **FAQ Accordion**: Expand and collapse questions to confirm smooth toggling.
5. **Contact Form Validation**: Submit an empty or invalid form to verify inline validation messages, then submit valid inputs to verify the confirmation message.
6. **Footer Links & Modals**: Confirm all anchor links scroll to sections and `Privacy Policy`, `Terms of Service`, and `Security & SOC 2` open cleanly.
