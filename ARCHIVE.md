# Retired tools and theme Editor

This branch keeps the Mudlark Media site as it stood on 2026-07-25, with the pieces taken off
the public site on 2026-11-29:

- **Workspace Hub** — `website/pages/tools/project.html`, hosting the three below.
- **Mind Map** — `website/pages/tools/mindmap.html`. Runs alone with no backend: with the
  placeholder settings it starts in offline mode, and boards save to and load from a file.
- **Archive** — `website/pages/tools/docs.html` (file upload to Google Drive).
- **Task Manager** — `website/pages/tools/tasks.html`.
- **Tools page** — `website/pages/tools.html`, including the cards for the planned tools
  (News Room, Wires, Masthead, Digital Checkup, OpSec Self-Assessment), which were never built.
- **Theme Editor** — the "Editor" button in the footer of `website/pages/home.html` (also
  copied into the two long articles). It edits palette, fonts, section colours, spacing,
  figure art and the background pattern, and can export the page as HTML. The font picker
  offers every family in `website/Style Guide/Fonts`.

## Running it

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File serve.ps1
```

This serves the repository at `http://localhost:8080`.

## Connecting a backend

The hosted backend was shut down. Every connection setting is a placeholder (`YOUR_…`)
in the four files under `website/pages/tools/`. To get collaboration and uploads back,
supply your own:

1. **Firebase Realtime Database** (free plan). Put its web config in `FIREBASE_CONFIG`.
   Rules used:
   ```json
   { "rules": { "projects": { "$projectId": { ".read": true, ".write": true } } } }
   ```
2. **Upload gateway**: a Google Apps Script web app deployed with *Execute as: Me* and
   *Access: Anyone*. It hands the browser a short-lived Drive token, and the browser uploads
   straight to Drive. Put its `/exec` URL in `GATEWAY_URL` in `project.html`, `docs.html` and
   `mindmap.html`.

   `appsscript.json`:
   ```json
   {
     "timeZone": "America/Los_Angeles",
     "dependencies": {},
     "exceptionLogging": "STACKDRIVER",
     "runtimeVersion": "V8",
     "oauthScopes": ["https://www.googleapis.com/auth/drive"]
   }
   ```

   `Code.gs`:
   ```javascript
   function doGet(e) {
     if (e.parameter.action !== 'ticket') return jsonOut({ error: 'unknown action' });
     var folder = getOrCreateFolder('Mudlark Media Archive');
     return jsonOut({ token: ScriptApp.getOAuthToken(), folderId: folder.getId() });
   }

   function getOrCreateFolder(name) {
     var it = DriveApp.getFoldersByName(name);
     return it.hasNext() ? it.next() : DriveApp.createFolder(name);
   }

   function jsonOut(obj) {
     return ContentService.createTextOutput(JSON.stringify(obj))
       .setMimeType(ContentService.MimeType.JSON);
   }
   ```

Data layout: `projects/<projectId>/graph/state` (board), `graph/inbox` (documents waiting
to be placed as nodes), `presence`, `docs` (Archive index), `tasks`; the shared registry
and to-dos live under `projects/_index/`.
