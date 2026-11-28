// Real Google Workspace APIs (Gmail, Drive, Tasks, Forms, People/Contacts)

function encodeBase64UrlUtf8(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function workspaceFetch<T>(url: string, accessToken: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(init?.headers || {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg =
      (data as { error?: { message?: string } })?.error?.message ||
      `Google API Fehler (${res.status})`;
    throw new Error(errMsg);
  }
  return data as T;
}

// --- Gmail ---
export async function sendTestStartEmail(params: {
  accessToken: string;
  toEmail: string;
  subject: string;
  body: string;
}): Promise<{ id: string }> {
  const mimeMessage = [
    `To: ${params.toEmail}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'MIME-Version: 1.0',
    `Subject: =?UTF-8?B?${btoa(unescape(encodeURIComponent(params.subject)))}?=`,
    '',
    params.body,
  ].join('\r\n');

  const raw = encodeBase64UrlUtf8(mimeMessage);
  return workspaceFetch<{ id: string }>(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
    params.accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ raw }),
    }
  );
}

export async function listRecentGmailThreads(accessToken: string): Promise<{
  messages: { id: string; snippet?: string; subject?: string; from?: string }[];
}> {
  const list = await workspaceFetch<{ messages?: { id: string }[] }>(
    'https://gmail.googleapis.com/gmail/v1/users/me/messages?maxResults=5',
    accessToken
  );
  const ids = list.messages || [];
  const details = await Promise.all(
    ids.map(async (m) => {
      const msg = await workspaceFetch<{
        id: string;
        snippet?: string;
        payload?: { headers?: { name: string; value: string }[] };
      }>(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(m.id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From`,
        accessToken
      );
      const headers = msg.payload?.headers || [];
      return {
        id: msg.id,
        snippet: msg.snippet,
        subject: headers.find((h) => h.name === 'Subject')?.value,
        from: headers.find((h) => h.name === 'From')?.value,
      };
    })
  );
  return { messages: details };
}

// --- Google Drive ---
export interface DriveFileSummary {
  id: string;
  name: string;
  mimeType: string;
  webViewLink?: string;
  size?: string;
  modifiedTime?: string;
}

export async function listDriveFiles(accessToken: string): Promise<DriveFileSummary[]> {
  const data = await workspaceFetch<{ files?: DriveFileSummary[] }>(
    'https://www.googleapis.com/drive/v3/files?pageSize=12&fields=files(id,name,mimeType,webViewLink,size,modifiedTime)',
    accessToken
  );
  return data.files || [];
}

export async function uploadBlobToDrive(params: {
  accessToken: string;
  fileName: string;
  mimeType: string;
  blob: Blob;
}): Promise<DriveFileSummary> {
  const metadata = { name: params.fileName, mimeType: params.mimeType };
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', params.blob, params.fileName);

  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,webViewLink,size,modifiedTime',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${params.accessToken}` },
      body: form,
    }
  );
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(
      (data as { error?: { message?: string } })?.error?.message || 'Drive Upload fehlgeschlagen'
    );
  }
  return data as DriveFileSummary;
}

// --- Google Tasks ---
export interface GoogleTaskItem {
  id: string;
  title: string;
  status: string;
  notes?: string;
  due?: string;
}

export async function listDefaultTasks(accessToken: string): Promise<{
  listId: string;
  tasks: GoogleTaskItem[];
}> {
  const lists = await workspaceFetch<{ items?: { id: string; title: string }[] }>(
    'https://tasks.googleapis.com/tasks/v1/users/@me/lists',
    accessToken
  );
  const listId = lists.items?.[0]?.id || '@default';
  const tasksResp = await workspaceFetch<{ items?: GoogleTaskItem[] }>(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(listId)}/tasks?maxResults=20`,
    accessToken
  );
  return { listId, tasks: tasksResp.items || [] };
}

export async function createGoogleTask(params: {
  accessToken: string;
  listId: string;
  title: string;
  notes?: string;
}): Promise<GoogleTaskItem> {
  return workspaceFetch<GoogleTaskItem>(
    `https://tasks.googleapis.com/tasks/v1/lists/${encodeURIComponent(params.listId)}/tasks`,
    params.accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: params.title, notes: params.notes }),
    }
  );
}

// --- Google Forms ---
export async function createTesterFeedbackForm(params: {
  accessToken: string;
  appTitle: string;
  packageName: string;
}): Promise<{ formId: string; responderUri: string }> {
  const created = await workspaceFetch<{ formId: string; responderUri: string }>(
    'https://forms.googleapis.com/v1/forms',
    params.accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        info: {
          title: `Beta-Feedback: ${params.appTitle} (${params.packageName})`,
          documentTitle: `PlayCircle 14 Feedback - ${params.appTitle}`,
        },
      }),
    }
  );

  await workspaceFetch(
    `https://forms.googleapis.com/v1/forms/${encodeURIComponent(created.formId)}:batchUpdate`,
    params.accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [
          {
            createItem: {
              item: {
                title: 'Welches Android-Gerät und welche OS-Version nutzt du?',
                questionItem: { question: { required: true, textQuestion: { paragraph: false } } },
              },
              location: { index: 0 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Wie bewertest du Stabilität, UI & Onboarding (1-5)?',
                questionItem: {
                  question: {
                    required: true,
                    scaleQuestion: { low: 1, high: 5, lowLabel: 'Fehlerhaft', highLabel: 'Sehr stabil' },
                  },
                },
              },
              location: { index: 1 },
            },
          },
          {
            createItem: {
              item: {
                title: 'Konstruktives Feedback & gefundene Bugs',
                questionItem: { question: { required: true, textQuestion: { paragraph: true } } },
              },
              location: { index: 2 },
            },
          },
        ],
      }),
    }
  );

  return created;
}

export async function fetchFormResponses(accessToken: string, formId: string): Promise<number> {
  const safeId = encodeURIComponent(formId.trim());
  const data = await workspaceFetch<{ responses?: unknown[] }>(
    `https://forms.googleapis.com/v1/forms/${safeId}/responses`,
    accessToken
  );
  return data.responses?.length ?? 0;
}

// --- Google Contacts (People API) ---
export interface GoogleContactPerson {
  resourceName: string;
  displayName: string;
  email: string;
}

export async function listGoogleContacts(accessToken: string): Promise<GoogleContactPerson[]> {
  const data = await workspaceFetch<{
    connections?: {
      resourceName: string;
      names?: { displayName?: string }[];
      emailAddresses?: { value?: string }[];
    }[];
  }>(
    'https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses&pageSize=25',
    accessToken
  );
  return (data.connections || [])
    .map((c) => ({
      resourceName: c.resourceName,
      displayName: c.names?.[0]?.displayName || 'Kontakt',
      email: c.emailAddresses?.[0]?.value || '',
    }))
    .filter((c) => c.email.length > 0);
}
