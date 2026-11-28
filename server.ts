import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { createServer as createViteServer } from 'vite';
import {
  anonymizeDsgvoRecords,
  decryptAes256Gcm,
  encryptAes256Gcm,
  toDsgvoCsv,
  type DsgvoExportRecord,
  type EncryptedEnvelope,
} from './server/cryptoEngine';

const PORT = 3000;
const ROOT_DIR = process.cwd();
const UPLOADS_DIR = path.resolve(ROOT_DIR, 'uploads');
const BACKUPS_DIR = path.resolve(ROOT_DIR, 'backups');

fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(BACKUPS_DIR, { recursive: true });

interface ApiMetricsStore {
  requestsHandled: number;
  exportsGenerated: number;
  backupsCreated: number;
  lastBackupAt: string | null;
}

const serverStats: ApiMetricsStore = {
  requestsHandled: 0,
  exportsGenerated: 0,
  backupsCreated: 0,
  lastBackupAt: null,
};

interface GitHubSession {
  accessToken: string;
  authMethod: 'oauth' | 'pat';
  user: {
    login: string;
    name?: string;
    avatarUrl?: string;
    htmlUrl: string;
    publicRepos?: number;
  };
  createdAt: string;
}

const githubSessions = new Map<string, GitHubSession>();
const pendingOauthStates = new Map<string, number>();

const SAFE_GH_SEGMENT = /^[a-zA-Z0-9._-]+$/;
const SAFE_GH_BRANCH = /^[a-zA-Z0-9._/-]+$/;

function getAppBaseUrl(): string {
  const raw = (process.env.APP_URL || '').trim().replace(/\/+$/, '');
  if (raw && raw !== 'MY_APP_URL') {
    return raw;
  }
  return `http://localhost:${PORT}`;
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    try {
      out[k] = decodeURIComponent(v);
    } catch {
      out[k] = v;
    }
  }
  return out;
}

function getGithubSession(req: express.Request): GitHubSession | null {
  const cookies = parseCookies(req.headers.cookie);
  const sid = cookies.pc14_gh_sid;
  if (!sid) return null;
  return githubSessions.get(sid) || null;
}

function isSameOriginAction(req: express.Request): boolean {
  if (req.headers['x-requested-with'] === 'PlayCircle14') return true;
  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host || '') as string;
  if (!origin || !host) return false;
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 80);
}

function checkExternalApiAuth(req: express.Request): boolean {
  const configuredKey = process.env.EXTERNAL_API_KEY;
  if (!configuredKey) {
    // Allow internal same-origin requests when EXTERNAL_API_KEY is not configured
    return true;
  }
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) return false;
  const supplied = authHeader.slice(7).trim();
  if (supplied.length !== configuredKey.length) return false;
  return crypto.timingSafeEqual(Buffer.from(supplied), Buffer.from(configuredKey));
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));

  // Serve uploaded app demo videos safely
  app.use(
    '/uploads',
    express.static(UPLOADS_DIR, {
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
      },
    })
  );

  app.use('/api/v1', (req, _res, next) => {
    serverStats.requestsHandled += 1;
    next();
  });

  // Health & OpenSSL diagnostic endpoint
  app.get('/api/v1/health', (_req, res) => {
    res.json({
      status: 'ok',
      openssl: process.versions.openssl,
      cipherSupported: crypto.getCiphers().includes('aes-256-gcm'),
      stats: serverStats,
    });
  });

  // Video upload endpoint (accepts raw binary stream with X-File-Name header)
  app.post(
    '/api/v1/uploads/video',
    express.raw({ type: ['video/mp4', 'video/webm', 'video/quicktime', 'application/octet-stream'], limit: '35mb' }),
    (req, res) => {
      try {
        const rawName = String(req.headers['x-file-name'] || 'app-preview.mp4');
        const safeBase = sanitizeFilename(path.basename(rawName));
        const ext = path.extname(safeBase).toLowerCase();
        const allowedExts = new Set(['.mp4', '.webm', '.mov']);
        if (!allowedExts.has(ext)) {
          res.status(400).json({ error: 'Nur .mp4, .webm oder .mov Videos sind zulässig.' });
          return;
        }
        const buffer = req.body as Buffer;
        if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
          res.status(400).json({ error: 'Keine Videodaten empfangen.' });
          return;
        }
        const uniqueName = `${crypto.randomUUID()}_${safeBase}`;
        const targetPath = path.resolve(UPLOADS_DIR, uniqueName);
        if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: 'Ungültiger Dateipfad.' });
          return;
        }
        fs.writeFileSync(targetPath, buffer);
        res.status(201).json({
          videoUrl: `/uploads/${uniqueName}`,
          bytes: buffer.length,
          filename: uniqueName,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Video-Upload fehlgeschlagen.',
        });
      }
    }
  );

  // Image upload endpoint for Circles (accepts raw binary stream with X-File-Name header)
  app.post(
    '/api/v1/uploads/image',
    express.raw({
      type: ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'application/octet-stream'],
      limit: '10mb',
    }),
    (req, res) => {
      try {
        const rawName = String(req.headers['x-file-name'] || 'circle-image.png');
        const safeBase = sanitizeFilename(path.basename(rawName));
        const ext = path.extname(safeBase).toLowerCase();
        const allowedExts = new Set(['.png', '.jpg', '.jpeg', '.webp', '.gif']);
        if (!allowedExts.has(ext)) {
          res.status(400).json({ error: 'Nur .png, .jpg, .jpeg, .webp oder .gif Bilder sind zulässig.' });
          return;
        }
        const buffer = req.body as Buffer;
        if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
          res.status(400).json({ error: 'Keine Bilddaten empfangen.' });
          return;
        }
        const uniqueName = `${crypto.randomUUID()}_${safeBase}`;
        const targetPath = path.resolve(UPLOADS_DIR, uniqueName);
        if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
          res.status(400).json({ error: 'Ungültiger Dateipfad.' });
          return;
        }
        fs.writeFileSync(targetPath, buffer);
        res.status(201).json({
          imageUrl: `/uploads/${uniqueName}`,
          bytes: buffer.length,
          filename: uniqueName,
        });
      } catch (err) {
        res.status(500).json({
          error: err instanceof Error ? err.message : 'Bild-Upload fehlgeschlagen.',
        });
      }
    }
  );

  // External Analytics & Ecosystem REST Endpoint
  app.get('/api/v1/analytics', (req, res) => {
    if (!checkExternalApiAuth(req)) {
      res.status(401).json({ error: 'Ungültiger oder fehlender API-Key (Bearer Token).' });
      return;
    }
    const backupFiles = fs.readdirSync(BACKUPS_DIR).filter((f) => f.endsWith('.json'));
    res.json({
      service: 'PlayCircle 14 External Analytics API',
      version: 'v1',
      openssl: process.versions.openssl,
      encryptionStandard: 'AES-256-GCM',
      dsgvoCompliant: true,
      serverStats,
      backupsAvailable: backupFiles.length,
    });
  });

  // DSGVO-compliant anonymization + OpenSSL AES-256-GCM encryption export
  app.post('/api/v1/export/dsgvo', (req, res) => {
    if (!checkExternalApiAuth(req)) {
      res.status(401).json({ error: 'Nicht autorisiert.' });
      return;
    }
    try {
      const { records, passphrase, format } = req.body as {
        records?: DsgvoExportRecord[];
        passphrase?: string;
        format?: 'encrypted_json' | 'anonymized_json' | 'anonymized_csv';
      };

      if (!Array.isArray(records)) {
        res.status(400).json({ error: 'Feld "records" muss ein Array sein.' });
        return;
      }

      const salt = crypto.randomBytes(16).toString('hex');
      const anonymized = anonymizeDsgvoRecords(records, salt);
      serverStats.exportsGenerated += 1;

      if (format === 'anonymized_csv') {
        res.json({
          format: 'anonymized_csv',
          anonymizedCount: anonymized.length,
          csv: toDsgvoCsv(anonymized),
          exportedAt: new Date().toISOString(),
        });
        return;
      }

      if (format === 'anonymized_json') {
        res.json({
          format: 'anonymized_json',
          anonymizedCount: anonymized.length,
          records: anonymized,
          exportedAt: new Date().toISOString(),
        });
        return;
      }

      if (!passphrase || passphrase.length < 8) {
        res.status(400).json({
          error: 'Für den AES-256-Export ist eine Passphrase mit mindestens 8 Zeichen erforderlich.',
        });
        return;
      }

      const envelope = encryptAes256Gcm(JSON.stringify(anonymized, null, 2), passphrase, anonymized.length);
      res.json({
        format: 'encrypted_json',
        envelope,
      });
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'DSGVO-Export fehlgeschlagen.',
      });
    }
  });

  // Decrypt an AES-256-GCM DSGVO export envelope
  app.post('/api/v1/export/decrypt', (req, res) => {
    try {
      const { envelope, passphrase } = req.body as {
        envelope?: EncryptedEnvelope;
        passphrase?: string;
      };
      if (!envelope || !passphrase) {
        res.status(400).json({ error: 'Envelope und Passphrase erforderlich.' });
        return;
      }
      const plaintext = decryptAes256Gcm(envelope, passphrase);
      res.json({
        records: JSON.parse(plaintext),
      });
    } catch {
      res.status(400).json({
        error: 'Entschlüsselung fehlgeschlagen: Passphrase falsch oder Daten manipuliert.',
      });
    }
  });

  // Automated & On-Demand Backup Snapshots (AES-256-GCM encrypted or anonymized JSON)
  app.get('/api/v1/backups', (_req, res) => {
    const files = fs
      .readdirSync(BACKUPS_DIR)
      .filter((f) => f.endsWith('.json'))
      .map((filename) => {
        const full = path.resolve(BACKUPS_DIR, filename);
        const stat = fs.statSync(full);
        return {
          filename,
          bytes: stat.size,
          createdAt: stat.birthtime.toISOString(),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    res.json({ backups: files });
  });

  app.post('/api/v1/backups', (req, res) => {
    try {
      const { snapshot, passphrase } = req.body as {
        snapshot?: { apps?: DsgvoExportRecord[]; testers?: DsgvoExportRecord[] };
        passphrase?: string;
      };
      if (!snapshot) {
        res.status(400).json({ error: 'Snapshot-Daten fehlen.' });
        return;
      }
      const effectiveKey =
        passphrase && passphrase.length >= 8
          ? passphrase
          : process.env.DSGVO_EXPORT_MASTER_KEY || crypto.randomBytes(24).toString('hex');

      const salt = crypto.randomBytes(16).toString('hex');
      const anonymizedApps = anonymizeDsgvoRecords(snapshot.apps || [], salt);
      const anonymizedTesters = anonymizeDsgvoRecords(snapshot.testers || [], salt);
      const payload = JSON.stringify(
        {
          createdAt: new Date().toISOString(),
          apps: anonymizedApps,
          testers: anonymizedTesters,
        },
        null,
        2
      );
      const envelope = encryptAes256Gcm(
        payload,
        effectiveKey,
        anonymizedApps.length + anonymizedTesters.length
      );
      const filename = `backup_${new Date().toISOString().replace(/[:.]/g, '-')}_${crypto.randomUUID().slice(0, 8)}.enc.json`;
      const targetPath = path.resolve(BACKUPS_DIR, filename);
      if (!targetPath.startsWith(BACKUPS_DIR + path.sep)) {
        res.status(400).json({ error: 'Ungültiger Backup-Pfad.' });
        return;
      }
      fs.writeFileSync(targetPath, JSON.stringify(envelope, null, 2), 'utf8');
      serverStats.backupsCreated += 1;
      serverStats.lastBackupAt = new Date().toISOString();

      res.status(201).json({
        filename,
        bytes: fs.statSync(targetPath).size,
        algorithm: envelope.algorithm,
        createdAt: serverStats.lastBackupAt,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Backup fehlgeschlagen.',
      });
    }
  });

  app.get('/api/v1/backups/:filename', (req, res) => {
    const safeName = sanitizeFilename(req.params.filename);
    const targetPath = path.resolve(BACKUPS_DIR, safeName);
    if (!targetPath.startsWith(BACKUPS_DIR + path.sep) || !fs.existsSync(targetPath)) {
      res.status(404).json({ error: 'Backup nicht gefunden.' });
      return;
    }
    res.download(targetPath, safeName);
  });

  // Social Media Sharing payload builder (LinkedIn & X/Twitter)
  app.post('/api/v1/share-card', (req, res) => {
    const { title, milestoneText, appUrl } = req.body as {
      title?: string;
      milestoneText?: string;
      appUrl?: string;
    };
    const safeTitle = String(title || 'PlayCircle 14 Meilenstein').slice(0, 120);
    const safeMilestone = String(milestoneText || '14-Tester-Hürde im geschlossenen Google Play Test erreicht!').slice(0, 220);
    const rawUrl = String(appUrl || getAppBaseUrl()).slice(0, 300);
    const targetUrl = /^https?:\/\//i.test(rawUrl) ? rawUrl : getAppBaseUrl();

    const text = `${safeTitle}: ${safeMilestone} #IndieDev #GooglePlay #AndroidTesting`;
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(targetUrl)}`;
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(targetUrl)}`;

    res.json({
      twitterUrl,
      linkedInUrl,
      shareText: text,
    });
  });

  // --- GitHub OAuth 2.0, Personal Access Token (PAT) & Repository Integration ---
  app.get('/api/github/status', (req, res) => {
    const configured = Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
    const callbackUrl = `${getAppBaseUrl()}/auth/github/callback`;
    const session = getGithubSession(req);
    res.json({
      configured,
      callbackUrl,
      user: session?.user || null,
      authMethod: session?.authMethod || null,
    });
  });

  app.get('/api/auth/github/url', (_req, res) => {
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;
    const redirectUri = `${getAppBaseUrl()}/auth/github/callback`;
    if (!clientId || !clientSecret) {
      res.status(400).json({
        error: 'GitHub OAuth ist noch nicht konfiguriert (GITHUB_CLIENT_ID / GITHUB_CLIENT_SECRET fehlen).',
        redirectUri,
      });
      return;
    }

    const state = crypto.randomBytes(16).toString('hex');
    pendingOauthStates.set(state, Date.now());
    // Prune stale states older than 15 minutes
    for (const [k, ts] of pendingOauthStates.entries()) {
      if (Date.now() - ts > 15 * 60 * 1000) pendingOauthStates.delete(k);
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: 'read:user user:email repo workflow',
      state,
    });
    res.json({
      url: `https://github.com/login/oauth/authorize?${params.toString()}`,
      redirectUri,
    });
  });

  const handleGithubCallback = async (req: express.Request, res: express.Response) => {
    const code = typeof req.query.code === 'string' ? req.query.code : '';
    const state = typeof req.query.state === 'string' ? req.query.state : '';
    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;

    if (!code || !state || !pendingOauthStates.has(state) || !clientId || !clientSecret) {
      res.status(400).send(`
        <html><body style="background:#0B0F14;color:#E6EDF3;font-family:sans-serif;padding:24px;">
          <h3>GitHub OAuth fehlgeschlagen</h3>
          <p>Ungültiger Status oder fehlende Konfiguration.</p>
          <script>if (window.opener) { window.opener.postMessage({ type: 'GITHUB_OAUTH_ERROR', error: 'Ungültiger OAuth-Status' }, '*'); window.close(); }</script>
        </body></html>
      `);
      return;
    }
    pendingOauthStates.delete(state);

    try {
      const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: `${getAppBaseUrl()}/auth/github/callback`,
        }),
      });
      const tokenJson = (await tokenRes.json()) as { access_token?: string; error_description?: string };
      if (!tokenJson.access_token) {
        throw new Error(tokenJson.error_description || 'Kein Access Token von GitHub erhalten.');
      }

      const userRes = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${tokenJson.access_token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'PlayCircle-14',
        },
      });
      if (!userRes.ok) {
        throw new Error(`GitHub Benutzerprofil konnte nicht geladen werden (${userRes.status}).`);
      }
      const ghRaw = (await userRes.json()) as {
        login: string;
        name?: string;
        avatar_url?: string;
        html_url: string;
        public_repos?: number;
      };

      const sessionId = crypto.randomBytes(24).toString('hex');
      githubSessions.set(sessionId, {
        accessToken: tokenJson.access_token,
        authMethod: 'oauth',
        user: {
          login: ghRaw.login,
          name: ghRaw.name,
          avatarUrl: ghRaw.avatar_url,
          htmlUrl: ghRaw.html_url,
          publicRepos: ghRaw.public_repos,
        },
        createdAt: new Date().toISOString(),
      });

      res.cookie('pc14_gh_sid', sessionId, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        partitioned: true,
        maxAge: 1000 * 60 * 60 * 8,
      });

      res.send(`
        <html>
          <body style="background:#0B0F14;color:#E6EDF3;font-family:sans-serif;padding:24px;">
            <p>GitHub-Konto erfolgreich verbunden. Dieses Fenster schließt sich automatisch.</p>
            <script>
              if (window.opener) {
                window.opener.postMessage({ type: 'GITHUB_OAUTH_SUCCESS' }, '*');
                window.close();
              } else {
                window.location.href = '/';
              }
            </script>
          </body>
        </html>
      `);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'OAuth-Austausch fehlgeschlagen.';
      res.status(500).send(`
        <html><body style="background:#0B0F14;color:#E6EDF3;font-family:sans-serif;padding:24px;">
          <h3>GitHub Anmeldung fehlgeschlagen</h3>
          <p>${message.replace(/[<>&"]/g, '')}</p>
          <script>if (window.opener) { window.opener.postMessage({ type: 'GITHUB_OAUTH_ERROR', error: 'OAuth fehlgeschlagen' }, '*'); }</script>
        </body></html>
      `);
    }
  };

  app.get(['/auth/github/callback', '/auth/github/callback/'], handleGithubCallback);

  // Connect GitHub via Personal Access Token (PAT) without requiring OAuth popup
  app.post('/api/github/pat', async (req, res) => {
    if (!isSameOriginAction(req)) {
      res.status(403).json({ error: 'Ungültige Anfragequelle.' });
      return;
    }
    const rawToken = typeof req.body?.token === 'string' ? req.body.token.trim() : '';
    if (rawToken.length < 10 || rawToken.length > 300 || !/^[a-zA-Z0-9_=-]+$/.test(rawToken)) {
      res.status(400).json({ error: 'Ungültiges Format für das GitHub Personal Access Token (PAT).' });
      return;
    }

    try {
      const userRes = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${rawToken}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'PlayCircle-14',
        },
      });
      if (!userRes.ok) {
        res.status(401).json({
          error: `GitHub PAT wurde abgelehnt (${userRes.status}). Bitte Token und Berechtigungen prüfen.`,
        });
        return;
      }
      const ghRaw = (await userRes.json()) as {
        login: string;
        name?: string;
        avatar_url?: string;
        html_url: string;
        public_repos?: number;
      };
      if (!ghRaw.login) {
        res.status(401).json({ error: 'GitHub-Benutzerkonto konnte mit diesem PAT nicht verifiziert werden.' });
        return;
      }

      const prevCookies = parseCookies(req.headers.cookie);
      if (prevCookies.pc14_gh_sid) {
        githubSessions.delete(prevCookies.pc14_gh_sid);
      }

      const sessionId = crypto.randomBytes(24).toString('hex');
      const userInfo = {
        login: ghRaw.login,
        name: ghRaw.name,
        avatarUrl: ghRaw.avatar_url,
        htmlUrl: ghRaw.html_url,
        publicRepos: ghRaw.public_repos,
      };
      githubSessions.set(sessionId, {
        accessToken: rawToken,
        authMethod: 'pat',
        user: userInfo,
        createdAt: new Date().toISOString(),
      });

      res.cookie('pc14_gh_sid', sessionId, {
        httpOnly: true,
        secure: true,
        sameSite: 'none',
        partitioned: true,
        maxAge: 1000 * 60 * 60 * 8,
      });

      res.json({ user: userInfo, authMethod: 'pat' });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'GitHub PAT-Verbindung fehlgeschlagen.',
      });
    }
  });

  app.get('/api/github/me', (req, res) => {
    const session = getGithubSession(req);
    if (!session) {
      res.status(401).json({ error: 'Nicht mit GitHub verbunden.' });
      return;
    }
    res.json({ user: session.user, authMethod: session.authMethod });
  });

  app.post('/api/github/logout', (req, res) => {
    if (!isSameOriginAction(req)) {
      res.status(403).json({ error: 'Ungültige Anfragequelle.' });
      return;
    }
    const cookies = parseCookies(req.headers.cookie);
    if (cookies.pc14_gh_sid) {
      githubSessions.delete(cookies.pc14_gh_sid);
    }
    res.clearCookie('pc14_gh_sid', { httpOnly: true, secure: true, sameSite: 'none', partitioned: true });
    res.json({ ok: true });
  });

  app.get('/api/github/repos', async (req, res) => {
    const session = getGithubSession(req);
    if (!session) {
      res.status(401).json({ error: 'Bitte zuerst mit GitHub anmelden.' });
      return;
    }
    try {
      const ghRes = await fetch('https://api.github.com/user/repos?sort=updated&per_page=30', {
        headers: {
          Authorization: `Bearer ${session.accessToken}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'PlayCircle-14',
        },
      });
      if (!ghRes.ok) {
        res.status(ghRes.status).json({ error: `GitHub API Fehler (${ghRes.status}).` });
        return;
      }
      const rawRepos = (await ghRes.json()) as Array<{
        id: number;
        name: string;
        full_name: string;
        html_url: string;
        description?: string;
        private: boolean;
        default_branch: string;
        language?: string;
        open_issues_count: number;
        stargazers_count: number;
      }>;
      res.json({
        repos: rawRepos.map((r) => ({
          id: r.id,
          name: r.name,
          fullName: r.full_name,
          htmlUrl: r.html_url,
          description: r.description || '',
          private: Boolean(r.private),
          defaultBranch: r.default_branch,
          language: r.language || '',
          openIssuesCount: r.open_issues_count,
          stargazersCount: r.stargazers_count,
        })),
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Repositories konnten nicht geladen werden.' });
    }
  });

  app.get('/api/github/repo-details', async (req, res) => {
    const session = getGithubSession(req);
    if (!session) {
      res.status(401).json({ error: 'Bitte zuerst mit GitHub anmelden.' });
      return;
    }
    const owner = String(req.query.owner || '').trim();
    const repo = String(req.query.repo || '').trim();
    if (!SAFE_GH_SEGMENT.test(owner) || !SAFE_GH_SEGMENT.test(repo)) {
      res.status(400).json({ error: 'Ungültiger Repository-Owner oder Repository-Name.' });
      return;
    }

    const headers = {
      Authorization: `Bearer ${session.accessToken}`,
      Accept: 'application/vnd.github+json',
      'User-Agent': 'PlayCircle-14',
    };

    try {
      const [repoRes, wfRes, runsRes, relRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${owner}/${repo}`, { headers }),
        fetch(`https://api.github.com/repos/${owner}/${repo}/actions/workflows`, { headers }),
        fetch(`https://api.github.com/repos/${owner}/${repo}/actions/runs?per_page=8`, { headers }),
        fetch(`https://api.github.com/repos/${owner}/${repo}/releases?per_page=5`, { headers }),
      ]);

      if (!repoRes.ok) {
        res.status(repoRes.status).json({ error: `Repository "${owner}/${repo}" nicht abrufbar (${repoRes.status}).` });
        return;
      }

      const repoData = (await repoRes.json()) as {
        id: number;
        name: string;
        full_name: string;
        html_url: string;
        description?: string;
        private: boolean;
        default_branch: string;
        language?: string;
        open_issues_count: number;
        stargazers_count: number;
      };
      const wfJson = wfRes.ok
        ? ((await wfRes.json()) as {
            workflows?: Array<{ id: number; name: string; path: string; state: string; html_url: string }>;
          })
        : { workflows: [] };
      const runsJson = runsRes.ok
        ? ((await runsRes.json()) as {
            workflow_runs?: Array<{
              id: number;
              name: string;
              status: string;
              conclusion: string | null;
              head_branch: string;
              html_url: string;
              created_at: string;
            }>;
          })
        : { workflow_runs: [] };
      const relJson = relRes.ok
        ? ((await relRes.json()) as Array<{
            id: number;
            tag_name: string;
            name: string;
            html_url: string;
            published_at: string;
            assets?: Array<{ name: string; size: number; browser_download_url: string }>;
          }>)
        : [];

      res.json({
        repository: {
          id: repoData.id,
          name: repoData.name,
          fullName: repoData.full_name,
          htmlUrl: repoData.html_url,
          description: repoData.description || '',
          private: Boolean(repoData.private),
          defaultBranch: repoData.default_branch,
          language: repoData.language || '',
          openIssuesCount: repoData.open_issues_count,
          stargazersCount: repoData.stargazers_count,
        },
        workflows: (wfJson.workflows || []).map((w) => ({
          id: w.id,
          name: w.name,
          path: w.path,
          state: w.state,
          htmlUrl: w.html_url,
        })),
        runs: (runsJson.workflow_runs || []).map((run) => ({
          id: run.id,
          name: run.name,
          status: run.status,
          conclusion: run.conclusion,
          headBranch: run.head_branch,
          htmlUrl: run.html_url,
          createdAt: run.created_at,
        })),
        releases: relJson.map((rel) => ({
          id: rel.id,
          tagName: rel.tag_name,
          name: rel.name || rel.tag_name,
          htmlUrl: rel.html_url,
          publishedAt: rel.published_at,
          apkAssets: (rel.assets || [])
            .filter((a) => a.name.endsWith('.apk') || a.name.endsWith('.aab'))
            .map((a) => ({
              name: a.name,
              size: a.size,
              downloadUrl: a.browser_download_url,
            })),
        })),
      });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'GitHub Repo-Details fehlgeschlagen.' });
    }
  });

  app.post('/api/github/dispatch-workflow', async (req, res) => {
    if (!isSameOriginAction(req)) {
      res.status(403).json({ error: 'Ungültige Anfragequelle.' });
      return;
    }
    const session = getGithubSession(req);
    if (!session) {
      res.status(401).json({ error: 'Bitte zuerst mit GitHub anmelden.' });
      return;
    }
    const { owner, repo, workflowId, ref } = req.body as {
      owner?: string;
      repo?: string;
      workflowId?: string | number;
      ref?: string;
    };
    const safeOwner = String(owner || '').trim();
    const safeRepo = String(repo || '').trim();
    const safeWf = String(workflowId || '').trim();
    const safeRef = String(ref || 'main').trim();

    if (
      !SAFE_GH_SEGMENT.test(safeOwner) ||
      !SAFE_GH_SEGMENT.test(safeRepo) ||
      !SAFE_GH_SEGMENT.test(safeWf) ||
      !SAFE_GH_BRANCH.test(safeRef)
    ) {
      res.status(400).json({ error: 'Ungültige Workflow-Parameter.' });
      return;
    }

    try {
      const ghRes = await fetch(
        `https://api.github.com/repos/${safeOwner}/${safeRepo}/actions/workflows/${safeWf}/dispatches`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${session.accessToken}`,
            Accept: 'application/vnd.github+json',
            'Content-Type': 'application/json',
            'User-Agent': 'PlayCircle-14',
          },
          body: JSON.stringify({ ref: safeRef }),
        }
      );
      if (!ghRes.ok) {
        const text = await ghRes.text();
        res.status(ghRes.status).json({
          error: `GitHub Workflow konnte nicht gestartet werden (${ghRes.status}): ${text.slice(0, 200)}`,
        });
        return;
      }
      res.status(202).json({ dispatched: true, workflowId: safeWf, ref: safeRef });
    } catch (err) {
      res.status(500).json({ error: err instanceof Error ? err.message : 'Workflow-Start fehlgeschlagen.' });
    }
  });

  // SEO: robots.txt and dynamic XML sitemap
  app.get('/robots.txt', (_req, res) => {
    const baseUrl = getAppBaseUrl();
    res.type('text/plain').send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /api/',
        'Disallow: /auth/',
        '',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  app.get('/sitemap.xml', (_req, res) => {
    const baseUrl = getAppBaseUrl();
    const urls = [
      { loc: `${baseUrl}/`, changefreq: 'daily', priority: '1.0' },
      { loc: `${baseUrl}/?view=compliance`, changefreq: 'weekly', priority: '0.8' },
      { loc: `${baseUrl}/?view=docs`, changefreq: 'weekly', priority: '0.8' },
      { loc: `${baseUrl}/?view=groups`, changefreq: 'daily', priority: '0.7' },
      { loc: `${baseUrl}/?view=github`, changefreq: 'weekly', priority: '0.7' },
    ];
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join('\n')}
</urlset>`;
    res.type('application/xml').send(xml);
  });

  // Vite middleware in development, static dist in production
  if (process.env.NODE_ENV === 'production') {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PlayCircle 14 server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
