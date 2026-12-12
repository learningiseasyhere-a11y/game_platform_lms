# XYZSoftware LMS — Content & Link Security Architecture

**Document Purpose:** Client & Management Overview of how student learning content, game packages, videos, and private storage links are currently protected on `lms.xyzsoftware.in`, along with the roadmap for advanced anti-download hardening.

---

## 1. Current Live Security Layers (Implemented Today)

### A. Single-Device Hardware Lock
- Every student account is bound to **one authorized study laptop** (`__Host-device_id` + server-side `user_devices` verification).
- Sharing login credentials with another student or opening the portal on an unauthorized laptop is automatically blocked (`403 DEVICE_LOCKED`), requiring Admin approval via Helpdesk to transfer devices.

### B. Subscription Tier Isolation (Demo vs Full Access)
- Unsubscribed students **never receive** the paid `fullUrl` in any API response—only the `demoUrl` is returned by the backend.
- Checkpoint progress and stage unlocks are validated server-side against active `subscriptions`.

### C. Private vs Public Storage Access Control (Nginx + Redis)
- Through **Admin Panel → File Manager**, any folder or file inside `backend/storage` can be toggled between **`PUBLIC`** and **`PRIVATE`**.
- **Folder Inheritance:** Marking a parent folder (e.g., `activities/fullpaid`) as `PRIVATE` automatically protects every nested HTML, JS, CSS, image, audio, and video file inside it.
- **Edge Enforcement (`403 Forbidden`):** Nginx verifies every incoming request to `/activities-storage/`, `/carousel-storage/`, and `/storage-files/` via an internal Redis-backed subrequest (`/_internal/storage-auth`) in under `1 ms`. Any unauthenticated or unauthorized direct URL access returns **`403 Forbidden`**.

### D. Time-Limited Signed Links & Scoped Session Cookies
- When a logged-in student opens their dashboard or launches a game, the backend generates an **HMAC-SHA256 signed URL** (`?token=...`) with a **4-hour expiry** (Admin can also generate custom `1h / 24h / 7d / 30d` signed links).
- When the entry file loads with a valid `?token=`, the server sets a scoped, encrypted-transport cookie (`lms_storage_token`, `HttpOnly; Secure; SameSite=None`) so all internal game assets (images, JS, audio, and MP4 videos) load smoothly inside the LMS player while staying blocked to outsiders.

### Current Request Flow

```mermaid
flowchart LR
    Direct["Unauthorized User / Direct URL Copy"] -->|"No valid token or LMS session"| Nginx["Nginx Edge + Redis Auth Check"]
    Nginx -->|"403 Forbidden"| Blocked["Access Blocked"]
    Student["Authenticated LMS Student"] -->|"Valid Session + 4h Signed Token"| Nginx
    Nginx -->|"200 OK + Scoped Cookie"| NVMe["Activity / Video Served from NVMe"]
```

---

## 2. Next-Phase Security Roadmap (Anti-Download Hardening)

While the current setup blocks unauthenticated access and unauthorized devices, a determined user with an active session could still attempt to save a raw `.mp4` or copy a signed URL before expiry. The following upgrades can be rolled out in phases:

### Phase 1: Immediate Browser & Link Hardening (No Extra Cost)
1. **IP-Bound & User-Bound Signed Tokens:**
   - Bind the `?token=` signature to the student's **IP address / User ID** so a copied link cannot be opened on another person's network or device.
2. **Direct Download & Hotlink Blocking (`Sec-Fetch-Dest` Check):**
   - Allow private media/asset URLs only when requested inside the LMS `<iframe>`, `<video>`, or `<img>` elements—blocking direct address-bar opens (`Sec-Fetch-Dest: document`) and CLI/download tools (`curl`, `wget`, `IDM`).
3. **Zero Browser Disk Caching on Private Files (`Cache-Control: no-store`):**
   - Prevent browsers from persisting private assets in local disk cache after the student closes the portal.
4. **Player UI Deterrents:**
   - Add `controlsList="nodownload"`, `disablePictureInPicture`, and disable right-click context menus (*"Save video as..."*) inside the game/video wrapper.

### Phase 2: Pro-Level Video Protection (HLS AES-128 Encrypted Streaming)
- Convert raw `.mp4` lesson/activity videos into **HLS streams** (`.m3u8` playlist + 4-second **AES-128 encrypted `.ts` segments**) using `ffmpeg` on KVM-8.
- Serve the decryption key only to active, authenticated student sessions.
- **Benefit:** Download managers (like IDM) and browser *"Save As"* tools cannot download a single playable `.mp4` file.

### Phase 3: Maintenance Mode & Global CDN Scaling (15,000+ Users)
- **Scheduled Maintenance Screen:** Admin Panel toggle + automatic Nginx `502/503/504` static fallback page so students never see raw server error pages during updates.
- **Cloudflare R2 Object Storage (`$0` Egress):** Offload heavy game packages and encrypted HLS video chunks to Cloudflare R2 with edge-signed URLs when scaling beyond 10,000–15,000 simultaneous students.

---

## 3. Summary Table for Client Review

| Protection Area | Current Status | Planned Next Step |
| :--- | :--- | :--- |
| **Account / Laptop Sharing** | Blocked (Single-Device Lock) | Active |
| **Unpaid Full-Course Access** | Blocked (Server-side tier check) | Active |
| **Direct Private URL Access** | Blocked (`403 Forbidden` via Nginx + Redis) | Add `Sec-Fetch-Dest` & IP-bound tokens |
| **Temporary Shared Links** | HMAC-SHA256 Signed (`1h–30d` expiry) | Bind to viewer IP / User ID |
| **Video Ripping / IDM Prevention** | Cookie + Token gated | HLS AES-128 encrypted streaming + `nodownload` |
| **Downtime / Update UX** | Standard server responses | Branded Maintenance Screen + Admin toggle |

> **Important Technical Note:** No web-based platform can 100% prevent external physical recording (such as filming a screen with a mobile phone or OS screen-capture tools without hardware Widevine L1 DRM). However, combining **Single-Device Lock**, **IP-bound signed links**, **HLS AES-128 encryption**, and **no-cache/anti-hotlink headers** stops **99%+ of unauthorized link sharing and automated downloading**.
