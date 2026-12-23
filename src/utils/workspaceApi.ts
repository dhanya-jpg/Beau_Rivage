import type { CustomerOrder } from '../types/fashion';
import { buildOrderEmailPayload } from './catalogLogic';

export interface WorkspaceDriveFile {
  id: string;
  name: string;
  mimeType: string;
  size?: string;
  modifiedTime?: string;
  webViewLink?: string;
  starred?: boolean;
}

export interface WorkspaceGmailMessageSummary {
  id: string;
  threadId: string;
  snippet: string;
  subject: string;
  from: string;
  to: string;
  date: string;
  labelIds: string[];
}

export interface WorkspaceGmailMessageDetail extends WorkspaceGmailMessageSummary {
  bodyText: string;
}

export interface WorkspaceGoogleDocSummary {
  id: string;
  name: string;
  modifiedTime?: string;
  webViewLink?: string;
}

export interface WorkspaceGoogleDocDetail {
  documentId: string;
  title: string;
  textContent: string;
  url: string;
  revisionId?: string;
}

export class WorkspaceApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function utf8ToBase64Url(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function base64UrlToUtf8(b64Url: string): string {
  if (!b64Url) return '';
  const padded = b64Url.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((b64Url.length + 3) % 4);
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

export function encodeMimeHeaderUtf8(value: string): string {
  const clean = value.replace(/[\r\n]+/g, ' ').trim();
  if (/^[\x20-\x7E]*$/.test(clean)) return clean;
  const std = utf8ToBase64Url(clean).replace(/-/g, '+').replace(/_/g, '/');
  const padded = std + '==='.slice((std.length + 3) % 4);
  return `=?UTF-8?B?${padded}?=`;
}

export function encodeGmailRawMessage(params: {
  to: string;
  subject: string;
  textBody: string;
  htmlBody?: string;
}): string {
  const boundary = `br_boundary_${Date.now().toString(36)}`;
  const cleanTo = params.to.replace(/[\r\n]+/g, ' ').trim();
  const encodedSubject = encodeMimeHeaderUtf8(params.subject);

  const lines: string[] = [
    `To: ${cleanTo}`,
    `Subject: ${encodedSubject}`,
    'MIME-Version: 1.0',
  ];

  if (params.htmlBody) {
    lines.push(`Content-Type: multipart/alternative; boundary="${boundary}"`);
    lines.push('');
    lines.push(`--${boundary}`);
    lines.push('Content-Type: text/plain; charset="UTF-8"');
    lines.push('Content-Transfer-Encoding: 8bit');
    lines.push('');
    lines.push(params.textBody);
    lines.push('');
    lines.push(`--${boundary}`);
    lines.push('Content-Type: text/html; charset="UTF-8"');
    lines.push('Content-Transfer-Encoding: 8bit');
    lines.push('');
    lines.push(params.htmlBody);
    lines.push('');
    lines.push(`--${boundary}--`);
  } else {
    lines.push('Content-Type: text/plain; charset="UTF-8"');
    lines.push('Content-Transfer-Encoding: 8bit');
    lines.push('');
    lines.push(params.textBody);
  }

  return utf8ToBase64Url(lines.join('\r\n'));
}

export function extractGmailHeader(
  headers: { name?: string; value?: string }[] | undefined,
  headerName: string
): string {
  if (!Array.isArray(headers)) return '';
  const match = headers.find((h) => h.name?.toLowerCase() === headerName.toLowerCase());
  return match?.value || '';
}

export function formatDriveBytes(sizeStr?: string): string {
  const n = Number(sizeStr);
  if (!Number.isFinite(n) || n <= 0) return '—';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(1)} MB`;
}

async function googleFetch(url: string, accessToken: string, init: RequestInit = {}) {
  const headers = new Headers(init.headers);
  headers.set('Authorization', `Bearer ${accessToken}`);
  const res = await fetch(url, { ...init, headers });
  if (!res.ok) {
    let message = `Google API request failed (${res.status})`;
    try {
      const errJson = await res.json();
      if (errJson?.error?.message) {
        message = errJson.error.message;
      }
    } catch {
      // ignore non-json error bodies
    }
    throw new WorkspaceApiError(message, res.status);
  }
  if (res.status === 204) return null;
  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/json')) {
    return res.json();
  }
  return res.text();
}

export async function sendGmailMessage(
  accessToken: string,
  params: { to: string; subject: string; textBody: string; htmlBody?: string }
): Promise<{ id: string; threadId: string }> {
  const raw = encodeGmailRawMessage(params);
  const data = await googleFetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ raw }),
  });
  return { id: String(data?.id || ''), threadId: String(data?.threadId || '') };
}

export async function sendOrderReceiptViaGmail(
  accessToken: string,
  order: CustomerOrder,
  recipientEmail: string,
  appOrigin: string
): Promise<{ id: string; subject: string; htmlContent: string; textContent: string }> {
  const payload =
    order.emailReceipt?.htmlContent && order.emailReceipt?.textContent
      ? {
          subject: order.emailReceipt.subject,
          htmlContent: order.emailReceipt.htmlContent,
          textContent: order.emailReceipt.textContent,
        }
      : buildOrderEmailPayload(order, recipientEmail, appOrigin);

  const sent = await sendGmailMessage(accessToken, {
    to: recipientEmail,
    subject: payload.subject,
    textBody: payload.textContent,
    htmlBody: payload.htmlContent,
  });
  return {
    id: sent.id,
    subject: payload.subject,
    htmlContent: payload.htmlContent,
    textContent: payload.textContent,
  };
}

export async function listGmailMessages(
  accessToken: string,
  searchQuery = ''
): Promise<WorkspaceGmailMessageSummary[]> {
  const qs = new URLSearchParams({ maxResults: '15' });
  if (searchQuery.trim()) qs.set('q', searchQuery.trim());

  const listData = await googleFetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages?${qs.toString()}`,
    accessToken
  );
  const ids: { id: string }[] = Array.isArray(listData?.messages) ? listData.messages : [];
  if (ids.length === 0) return [];

  const details = await Promise.all(
    ids.slice(0, 12).map(async (item) => {
      const msg = await googleFetch(
        `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(item.id)}?format=metadata&metadataHeaders=Subject&metadataHeaders=From&metadataHeaders=To&metadataHeaders=Date`,
        accessToken
      );
      const headers = msg?.payload?.headers;
      return {
        id: String(msg.id),
        threadId: String(msg.threadId || ''),
        snippet: String(msg.snippet || ''),
        subject: extractGmailHeader(headers, 'Subject') || '(No Subject)',
        from: extractGmailHeader(headers, 'From') || 'Unknown Sender',
        to: extractGmailHeader(headers, 'To') || '',
        date: extractGmailHeader(headers, 'Date') || '',
        labelIds: Array.isArray(msg.labelIds) ? msg.labelIds : [],
      } satisfies WorkspaceGmailMessageSummary;
    })
  );
  return details;
}

function findPlainTextBody(payload: any): string {
  if (!payload) return '';
  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    return base64UrlToUtf8(payload.body.data);
  }
  if (Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const found = findPlainTextBody(part);
      if (found) return found;
    }
  }
  if (payload.body?.data) {
    const decoded = base64UrlToUtf8(payload.body.data);
    return decoded.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  return '';
}

export async function getGmailMessageDetail(
  accessToken: string,
  messageId: string
): Promise<WorkspaceGmailMessageDetail> {
  const msg = await googleFetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}?format=full`,
    accessToken
  );
  const headers = msg?.payload?.headers;
  const bodyText = findPlainTextBody(msg?.payload) || String(msg?.snippet || '');
  return {
    id: String(msg.id),
    threadId: String(msg.threadId || ''),
    snippet: String(msg.snippet || ''),
    subject: extractGmailHeader(headers, 'Subject') || '(No Subject)',
    from: extractGmailHeader(headers, 'From') || 'Unknown Sender',
    to: extractGmailHeader(headers, 'To') || '',
    date: extractGmailHeader(headers, 'Date') || '',
    labelIds: Array.isArray(msg.labelIds) ? msg.labelIds : [],
    bodyText,
  };
}

export async function trashGmailMessage(accessToken: string, messageId: string): Promise<void> {
  await googleFetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/messages/${encodeURIComponent(messageId)}/trash`,
    accessToken,
    { method: 'POST' }
  );
}

export async function listDriveFiles(
  accessToken: string,
  searchTerm = ''
): Promise<WorkspaceDriveFile[]> {
  const qParts = ['trashed = false'];
  if (searchTerm.trim()) {
    const escaped = searchTerm.trim().replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    qParts.push(`name contains '${escaped}'`);
  }
  const qs = new URLSearchParams({
    q: qParts.join(' and '),
    pageSize: '25',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,mimeType,size,modifiedTime,webViewLink,starred)',
  });
  const data = await googleFetch(`https://www.googleapis.com/drive/v3/files?${qs.toString()}`, accessToken);
  return Array.isArray(data?.files) ? data.files : [];
}

async function multipartUploadToDrive(
  accessToken: string,
  metadata: Record<string, unknown>,
  content: Blob | string,
  mimeType: string
): Promise<WorkspaceDriveFile> {
  const boundary = `br_drive_${Date.now().toString(36)}`;
  const form = new FormData();
  form.append('metadata', new Blob([JSON.stringify(metadata)], { type: 'application/json' }));
  form.append('file', content instanceof Blob ? content : new Blob([content], { type: mimeType }));

  // FormData handles multipart boundaries automatically when Content-Type is omitted
  void boundary;
  const res = await fetch(
    'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink,starred',
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}` },
      body: form,
    }
  );
  if (!res.ok) {
    let msg = `Drive upload failed (${res.status})`;
    try {
      const json = await res.json();
      if (json?.error?.message) msg = json.error.message;
    } catch {
      // ignore
    }
    throw new WorkspaceApiError(msg, res.status);
  }
  return (await res.json()) as WorkspaceDriveFile;
}

export async function ensureBeauRivageDriveFolder(accessToken: string): Promise<string> {
  const qs = new URLSearchParams({
    q: "name = 'Beau Rivage Atelier' and mimeType = 'application/vnd.google-apps.folder' and trashed = false",
    pageSize: '1',
    fields: 'files(id,name)',
  });
  const data = await googleFetch(`https://www.googleapis.com/drive/v3/files?${qs.toString()}`, accessToken);
  if (Array.isArray(data?.files) && data.files[0]?.id) {
    return String(data.files[0].id);
  }
  const created = await googleFetch('https://www.googleapis.com/drive/v3/files?fields=id', accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Beau Rivage Atelier',
      mimeType: 'application/vnd.google-apps.folder',
    }),
  });
  return String(created.id);
}

export async function uploadOrderDossierToDrive(
  accessToken: string,
  order: CustomerOrder,
  appOrigin: string
): Promise<WorkspaceDriveFile> {
  const folderId = await ensureBeauRivageDriveFolder(accessToken);
  const recipient = order.customerEmail || order.shippingAddress.email || 'client@beaurivage.maison';
  const payload =
    order.emailReceipt?.htmlContent
      ? order.emailReceipt.htmlContent
      : buildOrderEmailPayload(order, recipient, appOrigin).htmlContent;
  return multipartUploadToDrive(
    accessToken,
    {
      name: `Beau-Rivage-Invoice-${order.orderNumber}.html`,
      mimeType: 'text/html',
      parents: [folderId],
    },
    payload,
    'text/html'
  );
}

export async function uploadUserFileToDrive(
  accessToken: string,
  file: File
): Promise<WorkspaceDriveFile> {
  return multipartUploadToDrive(
    accessToken,
    {
      name: file.name,
      mimeType: file.type || 'application/octet-stream',
    },
    file,
    file.type || 'application/octet-stream'
  );
}

export async function createAtelierNoteInDrive(
  accessToken: string,
  title: string,
  content: string
): Promise<WorkspaceDriveFile> {
  const folderId = await ensureBeauRivageDriveFolder(accessToken);
  const safeName = title.trim().endsWith('.txt') ? title.trim() : `${title.trim()}.txt`;
  return multipartUploadToDrive(
    accessToken,
    {
      name: safeName,
      mimeType: 'text/plain',
      parents: [folderId],
    },
    content,
    'text/plain'
  );
}

export async function renameDriveFile(
  accessToken: string,
  fileId: string,
  newName: string
): Promise<WorkspaceDriveFile> {
  return googleFetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?fields=id,name,mimeType,size,modifiedTime,webViewLink,starred`,
    accessToken,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: newName.trim() }),
    }
  );
}

export async function deleteDriveFile(accessToken: string, fileId: string): Promise<void> {
  await googleFetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}`, accessToken, {
    method: 'DELETE',
  });
}

function readStructuralElementsText(elements: unknown): string {
  if (!Array.isArray(elements)) return '';
  let text = '';
  for (const rawEl of elements) {
    const el = rawEl as {
      paragraph?: { elements?: { textRun?: { content?: string } }[] };
      table?: { tableRows?: { tableCells?: { content?: unknown[] }[] }[] };
      tableOfContents?: { content?: unknown[] };
    };
    if (el?.paragraph?.elements && Array.isArray(el.paragraph.elements)) {
      for (const pe of el.paragraph.elements) {
        if (typeof pe?.textRun?.content === 'string') {
          text += pe.textRun.content;
        }
      }
    } else if (el?.table?.tableRows && Array.isArray(el.table.tableRows)) {
      for (const row of el.table.tableRows) {
        const cellTexts = (row.tableCells || []).map((cell) =>
          readStructuralElementsText(cell.content).trim()
        );
        if (cellTexts.some(Boolean)) {
          text += `${cellTexts.join(' | ')}\n`;
        }
      }
    } else if (el?.tableOfContents?.content) {
      text += readStructuralElementsText(el.tableOfContents.content);
    }
  }
  return text;
}

export function extractGoogleDocText(doc: unknown): string {
  const typed = doc as { body?: { content?: unknown[] } } | null | undefined;
  return readStructuralElementsText(typed?.body?.content).replace(/\r\n/g, '\n').trim();
}

export function buildOrderGoogleDocText(order: CustomerOrder): string {
  const placedDate = new Date(order.createdAtIso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const addr = order.shippingAddress;
  const itemLines = order.items.map(
    (item, index) =>
      `${index + 1}. ${item.name} (${item.colorName}, Size ${item.size}) — Qty ${item.quantity} × ₹${item.price.toLocaleString('en-IN')}`
  );
  const addressLine = [
    addr.fullName,
    addr.line1,
    addr.landmark,
    `${addr.city}, ${addr.state} ${addr.postalCode}`,
  ]
    .filter((part) => Boolean(part && part.trim()))
    .join(', ');

  return [
    'BEAU RIVAGE — ORDER SUMMARY & INVOICE',
    `Order Number: ${order.orderNumber}`,
    `Order Date: ${placedDate}`,
    `Status: ${order.orderStatus.toUpperCase()} (${order.paymentStatus.replace('_', ' ').toUpperCase()})`,
    `Payment Method: ${order.paymentMethod.toUpperCase()}`,
    `Expected Delivery: ${order.estimatedDeliveryLabel || 'Confirmed at dispatch'}`,
    '',
    'SHIPPING TO',
    addressLine || 'Not specified',
    addr.phone ? `Phone: ${addr.phone}` : '',
    order.customerEmail || addr.email ? `Email: ${order.customerEmail || addr.email}` : '',
    '',
    'ITEMS',
    ...itemLines,
    '',
    'TOTALS (INR)',
    `Subtotal: ₹${order.subtotal.toLocaleString('en-IN')}`,
    `Shipping: ₹${order.shipping.toLocaleString('en-IN')}`,
    `GST / Tax: ₹${order.tax.toLocaleString('en-IN')}`,
    `Grand Total: ₹${order.total.toLocaleString('en-IN')}`,
    '',
    'Generated via Beau Rivage Google Workspace Atelier.',
  ]
    .filter((line) => line !== undefined)
    .join('\n');
}

export async function listGoogleDocs(
  accessToken: string,
  searchTerm = ''
): Promise<WorkspaceGoogleDocSummary[]> {
  const qParts = [
    "mimeType = 'application/vnd.google-apps.document'",
    'trashed = false',
  ];
  if (searchTerm.trim()) {
    const escaped = searchTerm.trim().replace(/\\/g, '\\\\').replace(/'/g, "\\'");
    qParts.push(`name contains '${escaped}'`);
  }
  const qs = new URLSearchParams({
    q: qParts.join(' and '),
    pageSize: '25',
    orderBy: 'modifiedTime desc',
    fields: 'files(id,name,mimeType,modifiedTime,webViewLink)',
  });
  const data = await googleFetch(`https://www.googleapis.com/drive/v3/files?${qs.toString()}`, accessToken);
  if (!Array.isArray(data?.files)) return [];
  return data.files.map((file: Record<string, unknown>) => {
    const id = String(file.id || '');
    return {
      id,
      name: String(file.name || 'Untitled Document'),
      modifiedTime: typeof file.modifiedTime === 'string' ? file.modifiedTime : undefined,
      webViewLink:
        typeof file.webViewLink === 'string'
          ? file.webViewLink
          : id
            ? `https://docs.google.com/document/d/${encodeURIComponent(id)}/edit`
            : undefined,
    } satisfies WorkspaceGoogleDocSummary;
  });
}

export async function getGoogleDoc(
  accessToken: string,
  documentId: string
): Promise<WorkspaceGoogleDocDetail> {
  const doc = await googleFetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}`,
    accessToken
  );
  const id = String(doc?.documentId || documentId);
  return {
    documentId: id,
    title: String(doc?.title || 'Untitled Document'),
    textContent: extractGoogleDocText(doc),
    url: `https://docs.google.com/document/d/${encodeURIComponent(id)}/edit`,
    revisionId: typeof doc?.revisionId === 'string' ? doc.revisionId : undefined,
  };
}

export async function createGoogleDoc(
  accessToken: string,
  title: string,
  initialText = ''
): Promise<{ documentId: string; title: string; url: string }> {
  const cleanTitle = title.trim() || 'Untitled Beau Rivage Document';
  const created = await googleFetch('https://docs.googleapis.com/v1/documents', accessToken, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: cleanTitle }),
  });
  const documentId = String(created?.documentId || '');
  if (documentId && initialText.trim()) {
    await googleFetch(
      `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}:batchUpdate`,
      accessToken,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [
            {
              insertText: {
                location: { index: 1 },
                text: `${initialText.trim()}\n`,
              },
            },
          ],
        }),
      }
    );
  }
  return {
    documentId,
    title: String(created?.title || cleanTitle),
    url: `https://docs.google.com/document/d/${encodeURIComponent(documentId)}/edit`,
  };
}

export async function appendTextToGoogleDoc(
  accessToken: string,
  documentId: string,
  text: string
): Promise<void> {
  const clean = text.trim();
  if (!clean) return;
  await googleFetch(
    `https://docs.googleapis.com/v1/documents/${encodeURIComponent(documentId)}:batchUpdate`,
    accessToken,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requests: [
          {
            insertText: {
              endOfSegmentLocation: { segmentId: '' },
              text: `\n${clean}\n`,
            },
          },
        ],
      }),
    }
  );
}

export async function createOrderSummaryGoogleDoc(
  accessToken: string,
  order: CustomerOrder
): Promise<{ documentId: string; title: string; url: string }> {
  const title = `Beau Rivage Order ${order.orderNumber}`;
  const content = buildOrderGoogleDocText(order);
  return createGoogleDoc(accessToken, title, content);
}
