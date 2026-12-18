import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  CheckCircle2,
  ExternalLink,
  FileText,
  FolderOpen,
  HardDrive,
  Inbox,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Upload,
} from 'lucide-react';
import { GoogleSignInButton } from '../components/GoogleSignInButton';
import { WorkspaceConfirmModal } from '../components/WorkspaceConfirmModal';
import { useStore } from '../context/StoreContext';
import {
  createAtelierNoteInDrive,
  deleteDriveFile,
  formatDriveBytes,
  getGmailMessageDetail,
  listDriveFiles,
  listGmailMessages,
  renameDriveFile,
  sendGmailMessage,
  sendOrderReceiptViaGmail,
  trashGmailMessage,
  uploadOrderDossierToDrive,
  uploadUserFileToDrive,
  WorkspaceApiError,
  type WorkspaceDriveFile,
  type WorkspaceGmailMessageDetail,
  type WorkspaceGmailMessageSummary,
} from '../utils/workspaceApi';

type WorkspaceTab = 'gmail' | 'drive';

interface PendingMutation {
  title: string;
  description: string;
  details: string[];
  confirmLabel: string;
  destructive?: boolean;
  execute: () => Promise<void>;
}

export function WorkspacePage() {
  const {
    user,
    authReady,
    workspaceAccessToken,
    connectWorkspaceGoogle,
    clearWorkspaceToken,
    orders,
    updateOrderEmailReceipt,
    showToast,
  } = useStore();

  const [tab, setTab] = useState<WorkspaceTab>('gmail');
  const [isConnecting, setIsConnecting] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  // Gmail State
  const [gmailQuery, setGmailQuery] = useState('');
  const [gmailMessages, setGmailMessages] = useState<WorkspaceGmailMessageSummary[]>([]);
  const [loadingGmail, setLoadingGmail] = useState(false);
  const [gmailError, setGmailError] = useState<string | null>(null);
  const [selectedMessage, setSelectedMessage] = useState<WorkspaceGmailMessageDetail | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  // Compose Email State
  const [composeOpen, setComposeOpen] = useState(false);
  const [composeTo, setComposeTo] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');

  // Drive State
  const [driveQuery, setDriveQuery] = useState('');
  const [driveFiles, setDriveFiles] = useState<WorkspaceDriveFile[]>([]);
  const [loadingDrive, setLoadingDrive] = useState(false);
  const [driveError, setDriveError] = useState<string | null>(null);
  const [noteOpen, setNoteOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [renamingFile, setRenamingFile] = useState<WorkspaceDriveFile | null>(null);
  const [renameDraft, setRenameDraft] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Explicit User Confirmation State
  const [pendingAction, setPendingAction] = useState<PendingMutation | null>(null);
  const [executingMutation, setExecutingMutation] = useState(false);

  const handleApiError = useCallback(
    (err: unknown, setter: (msg: string) => void) => {
      if (err instanceof WorkspaceApiError && err.status === 401) {
        clearWorkspaceToken();
        setAuthNotice('Your Google session expired. Sign in with Google again to continue.');
        setter('Session expired — please reconnect Google.');
        return;
      }
      setter(err instanceof Error ? err.message : 'Unable to reach Google Workspace.');
    },
    [clearWorkspaceToken]
  );

  const fetchGmail = useCallback(
    async (queryOverride?: string) => {
      if (!workspaceAccessToken) return;
      setLoadingGmail(true);
      setGmailError(null);
      try {
        const items = await listGmailMessages(workspaceAccessToken, queryOverride ?? gmailQuery);
        setGmailMessages(items);
      } catch (err) {
        handleApiError(err, setGmailError);
      } finally {
        setLoadingGmail(false);
      }
    },
    [gmailQuery, handleApiError, workspaceAccessToken]
  );

  const fetchDrive = useCallback(
    async (queryOverride?: string) => {
      if (!workspaceAccessToken) return;
      setLoadingDrive(true);
      setDriveError(null);
      try {
        const files = await listDriveFiles(workspaceAccessToken, queryOverride ?? driveQuery);
        setDriveFiles(files);
      } catch (err) {
        handleApiError(err, setDriveError);
      } finally {
        setLoadingDrive(false);
      }
    },
    [driveQuery, handleApiError, workspaceAccessToken]
  );

  useEffect(() => {
    if (!workspaceAccessToken) {
      setGmailMessages([]);
      setDriveFiles([]);
      setSelectedMessage(null);
      return;
    }
    fetchGmail('');
    fetchDrive('');
  }, [workspaceAccessToken]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleGoogleConnect = async () => {
    setIsConnecting(true);
    setAuthNotice(null);
    try {
      const token = await connectWorkspaceGoogle();
      if (!token) {
        setAuthNotice('Google signed in without a Workspace token. Please allow Drive & Gmail access in the pop-up.');
      }
    } catch {
      setAuthNotice('Sign-in was cancelled or blocked. Please allow pop-ups and try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  const openMessage = async (id: string) => {
    if (!workspaceAccessToken) return;
    setLoadingDetail(true);
    try {
      const detail = await getGmailMessageDetail(workspaceAccessToken, id);
      setSelectedMessage(detail);
    } catch (err) {
      handleApiError(err, setGmailError);
    } finally {
      setLoadingDetail(false);
    }
  };

  const runConfirmedMutation = async () => {
    if (!pendingAction) return;
    setExecutingMutation(true);
    try {
      await pendingAction.execute();
      setPendingAction(null);
    } catch (err) {
      if (err instanceof WorkspaceApiError && err.status === 401) {
        clearWorkspaceToken();
        setAuthNotice('Session expired — please reconnect your Google account.');
        setPendingAction(null);
      } else {
        showToast(err instanceof Error ? err.message : 'Workspace operation failed.');
      }
    } finally {
      setExecutingMutation(false);
    }
  };

  const requestSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceAccessToken) return;
    const to = composeTo.trim();
    const subject = composeSubject.trim();
    const body = composeBody.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to) || !subject || !body) {
      showToast('Enter recipient email, subject, and message body.');
      return;
    }

    setPendingAction({
      title: 'Send Email via Gmail?',
      description: 'Confirm sending this email from your connected Gmail account.',
      details: [`To: ${to}`, `Subject: ${subject}`],
      confirmLabel: 'Confirm & Send Email',
      execute: async () => {
        await sendGmailMessage(workspaceAccessToken, { to, subject, textBody: body });
        setComposeOpen(false);
        setComposeTo('');
        setComposeSubject('');
        setComposeBody('');
        showToast(`Email sent to ${to}`);
        await fetchGmail();
      },
    });
  };

  const requestSendLatestOrderMail = () => {
    if (!workspaceAccessToken || orders.length === 0) return;
    const latest = orders[0];
    const to = latest.customerEmail || latest.shippingAddress.email || user?.email || '';
    if (!to) {
      showToast('No recipient email found on this order.');
      return;
    }
    setPendingAction({
      title: `Send Order Receipt ${latest.orderNumber} via Gmail?`,
      description:
        'Send the itemized receipt, estimated delivery date, and review link from your connected Gmail account.',
      details: [
        `Recipient: ${to}`,
        `Order: ${latest.orderNumber}`,
        `Expected Delivery: ${latest.estimatedDeliveryLabel || 'Confirmed'}`,
      ],
      confirmLabel: 'Send via Gmail',
      execute: async () => {
        const sent = await sendOrderReceiptViaGmail(
          workspaceAccessToken,
          latest,
          to,
          window.location.origin
        );
        updateOrderEmailReceipt(latest.id, {
          sentTo: to,
          subject: sent.subject,
          deliveryMode: 'gmail_api',
          deliveryNote: `Delivered directly via Gmail (${to})`,
          messageId: sent.id,
          htmlContent: sent.htmlContent,
          textContent: sent.textContent,
          sentAtIso: new Date().toISOString(),
        });
        showToast(`Order receipt delivered to ${to}`);
        await fetchGmail();
      },
    });
  };

  const requestTrashMessage = (msg: WorkspaceGmailMessageDetail) => {
    if (!workspaceAccessToken) return;
    setPendingAction({
      title: 'Move Email to Gmail Trash?',
      description: 'This will move the selected email message to your Gmail Trash folder.',
      details: [`Subject: ${msg.subject}`, `From: ${msg.from}`],
      confirmLabel: 'Move to Trash',
      destructive: true,
      execute: async () => {
        await trashGmailMessage(workspaceAccessToken, msg.id);
        setSelectedMessage(null);
        showToast('Moved email to Trash');
        await fetchGmail();
      },
    });
  };

  const handleFileChosen = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !workspaceAccessToken) return;

    setPendingAction({
      title: 'Upload File to Google Drive?',
      description: 'Confirm uploading this file into your Google Drive.',
      details: [`File: ${file.name}`, `Size: ${formatDriveBytes(String(file.size))}`],
      confirmLabel: 'Upload File',
      execute: async () => {
        await uploadUserFileToDrive(workspaceAccessToken, file);
        showToast(`Uploaded ${file.name} to Google Drive`);
        await fetchDrive();
      },
    });
  };

  const requestSaveOrderToDrive = () => {
    if (!workspaceAccessToken || orders.length === 0) return;
    const latest = orders[0];
    setPendingAction({
      title: 'Save Order Invoice to Google Drive?',
      description: 'Creates an HTML invoice & delivery dossier inside your "Beau Rivage Atelier" folder.',
      details: [
        `File: Beau-Rivage-Invoice-${latest.orderNumber}.html`,
        `Folder: Beau Rivage Atelier`,
      ],
      confirmLabel: 'Save to Drive',
      execute: async () => {
        await uploadOrderDossierToDrive(workspaceAccessToken, latest, window.location.origin);
        showToast(`Saved invoice ${latest.orderNumber} to Google Drive`);
        await fetchDrive();
      },
    });
  };

  const requestCreateNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceAccessToken) return;
    if (!noteTitle.trim() || !noteContent.trim()) {
      showToast('Enter a note title and content.');
      return;
    }
    const cleanTitle = noteTitle.trim();
    const cleanContent = noteContent.trim();
    setPendingAction({
      title: 'Create Wardrobe Note in Google Drive?',
      description: 'Save a new text note inside your "Beau Rivage Atelier" Google Drive folder.',
      details: [`Filename: ${cleanTitle.endsWith('.txt') ? cleanTitle : `${cleanTitle}.txt`}`],
      confirmLabel: 'Create Note',
      execute: async () => {
        await createAtelierNoteInDrive(workspaceAccessToken, cleanTitle, cleanContent);
        setNoteOpen(false);
        setNoteTitle('');
        setNoteContent('');
        showToast('Saved atelier note to Google Drive');
        await fetchDrive();
      },
    });
  };

  const requestRenameDriveFile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workspaceAccessToken || !renamingFile || !renameDraft.trim()) return;
    const target = renamingFile;
    const nextName = renameDraft.trim();
    setPendingAction({
      title: 'Rename Google Drive File?',
      description: 'Update the filename in your Google Drive.',
      details: [`Current: ${target.name}`, `New Name: ${nextName}`],
      confirmLabel: 'Rename File',
      execute: async () => {
        await renameDriveFile(workspaceAccessToken, target.id, nextName);
        setRenamingFile(null);
        setRenameDraft('');
        showToast(`Renamed to ${nextName}`);
        await fetchDrive();
      },
    });
  };

  const requestDeleteDriveFile = (file: WorkspaceDriveFile) => {
    if (!workspaceAccessToken) return;
    setPendingAction({
      title: 'Permanently Delete File from Google Drive?',
      description: 'This permanently deletes the selected file from your Google Drive and cannot be undone.',
      details: [`File: ${file.name}`, `ID: ${file.id}`],
      confirmLabel: 'Delete Permanently',
      destructive: true,
      execute: async () => {
        await deleteDriveFile(workspaceAccessToken, file.id);
        showToast(`Deleted ${file.name}`);
        await fetchDrive();
      },
    });
  };

  if (!authReady) {
    return (
      <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-12 space-y-6">
        <div className="h-28 bg-[var(--bg-surface)] border border-[var(--border-hairline)] animate-pulse" />
        <div className="h-96 bg-[var(--bg-card)] border border-[var(--border-hairline)] animate-pulse" />
      </main>
    );
  }

  const needsAuth = !user || !workspaceAccessToken;

  if (needsAuth) {
    return (
      <main className="max-w-3xl mx-auto px-4 sm:px-8 py-14 sm:py-20">
        <section className="bg-[var(--bg-card)] border border-[var(--border-hairline)] overflow-hidden">
          <div className="bg-[var(--bg-espresso)] text-[#FBF8F3] px-8 py-8 border-b border-[var(--header-border)] space-y-2">
            <p className="text-xs tracking-[0.2em] uppercase text-[#C69D58]">
              Google Workspace Integration
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-medium">
              Connect Gmail &amp; Google Drive
            </h1>
            <p className="text-sm text-[#D8CEC0] max-w-xl leading-relaxed">
              Authorize your Google account to send Beau Rivage order confirmations straight through Gmail, read concierge messages, and archive invoices or wardrobe lookbooks in Google Drive.
            </p>
          </div>

          <div className="p-8 sm:p-10 space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-2">
                <div className="flex items-center gap-2 text-[var(--accent-cognac)]">
                  <Mail className="w-4 h-4" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">
                    Gmail Order &amp; Concierge Hub
                  </h2>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Deliver order confirmations with delivery dates and review links straight to your inbox, browse threads, and compose replies with confirmation before sending.
                </p>
              </div>

              <div className="p-5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] space-y-2">
                <div className="flex items-center gap-2 text-[var(--accent-cognac)]">
                  <HardDrive className="w-4 h-4" />
                  <h2 className="text-xs font-semibold uppercase tracking-[0.14em]">
                    Google Drive Atelier Vault
                  </h2>
                </div>
                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  Browse live Google Drive files, save formatted HTML order invoices to your Beau Rivage Atelier folder, upload assets, and organize styling notes.
                </p>
              </div>
            </div>

            {authNotice && (
              <div
                role="alert"
                className="p-4 border border-[var(--accent-cognac)] bg-[var(--accent-cognac)]/10 text-xs text-[var(--accent-cognac)]"
              >
                {authNotice}
              </div>
            )}

            <div className="flex flex-col items-center gap-3 pt-2">
              <GoogleSignInButton
                label={isConnecting ? 'Connecting Google...' : 'Sign in with Google'}
                disabled={isConnecting}
                onClick={handleGoogleConnect}
                className="w-full sm:w-auto min-w-[260px]"
              />
              <p className="text-[11px] text-[var(--text-secondary)] text-center">
                {user
                  ? `Signed in as ${user.email}. Click above once to authorize live Gmail & Drive access for this session.`
                  : 'OAuth access stays strictly in memory for this session and clears when you sign out.'}
              </p>
            </div>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-8 py-10 sm:py-12 space-y-8">
      {/* Connected Header */}
      <div className="bg-[var(--bg-espresso)] text-[#FBF8F3] border border-[var(--header-border)] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs tracking-[0.18em] uppercase text-[#C69D58]">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Connected to Google Workspace</span>
          </div>
          <h1 className="font-display text-3xl sm:text-4xl font-medium">
            Gmail &amp; Google Drive Atelier
          </h1>
          <p className="text-xs text-[#D8CEC0]">
            Active session for <strong>{user.email}</strong>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setTab('gmail')}
            className={`px-4 py-2.5 text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center gap-2 border transition-colors ${
              tab === 'gmail'
                ? 'bg-[var(--accent-cognac)] border-[var(--accent-cognac)] text-[#FBF8F3]'
                : 'border-[var(--header-border)] text-[#EAE1D4] hover:border-[#C69D58]'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Gmail ({gmailMessages.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('drive')}
            className={`px-4 py-2.5 text-xs font-medium tracking-[0.12em] uppercase inline-flex items-center gap-2 border transition-colors ${
              tab === 'drive'
                ? 'bg-[var(--accent-cognac)] border-[var(--accent-cognac)] text-[#FBF8F3]'
                : 'border-[var(--header-border)] text-[#EAE1D4] hover:border-[#C69D58]'
            }`}
          >
            <HardDrive className="w-3.5 h-3.5" />
            <span>Google Drive ({driveFiles.length})</span>
          </button>

          <button
            type="button"
            onClick={handleGoogleConnect}
            className="px-3.5 py-2.5 border border-[var(--header-border)] text-[#CFC4B4] hover:text-white text-xs tracking-[0.1em] uppercase"
          >
            Switch Google Account
          </button>
        </div>
      </div>

      {/* GMAIL TAB */}
      {tab === 'gmail' && (
        <section className="space-y-6">
          <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchGmail();
              }}
              className="flex flex-1 gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={gmailQuery}
                  onChange={(e) => setGmailQuery(e.target.value)}
                  placeholder="Search Gmail (e.g., Beau Rivage, invoice, order)"
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs font-medium uppercase tracking-[0.12em]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => fetchGmail()}
                aria-label="Refresh Gmail messages"
                className="px-3 py-2.5 border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent-cognac)]"
              >
                <RefreshCw className={`w-4 h-4 ${loadingGmail ? 'animate-spin' : ''}`} />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2.5">
              {orders.length > 0 && (
                <button
                  type="button"
                  onClick={requestSendLatestOrderMail}
                  className="px-4 py-2.5 border border-[var(--accent-cognac)] text-[var(--accent-cognac)] hover:bg-[var(--accent-cognac)] hover:text-[#FBF8F3] transition-colors text-xs font-semibold tracking-[0.1em] uppercase inline-flex items-center gap-1.5"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Email Receipt {orders[0].orderNumber}</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setComposeOpen((prev) => !prev)}
                className="px-4 py-2.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Compose Email</span>
              </button>
            </div>
          </div>

          {composeOpen && (
            <form
              onSubmit={requestSendEmail}
              className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                New Gmail Message
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  value={composeTo}
                  onChange={(e) => setComposeTo(e.target.value)}
                  placeholder="Recipient (e.g., dev.dave3033@gmail.com)"
                  className="px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
                />
                <input
                  type="text"
                  value={composeSubject}
                  onChange={(e) => setComposeSubject(e.target.value)}
                  placeholder="Subject"
                  className="px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
                />
              </div>
              <textarea
                rows={4}
                value={composeBody}
                onChange={(e) => setComposeBody(e.target.value)}
                placeholder="Write your email message..."
                className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[var(--accent-cognac)] text-[#FBF8F3] text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  Review &amp; Send
                </button>
                <button
                  type="button"
                  onClick={() => setComposeOpen(false)}
                  className="px-5 py-2.5 border border-[var(--border-hairline)] text-xs uppercase tracking-[0.12em]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {gmailError && (
            <div
              role="alert"
              className="p-4 border border-[var(--accent-cognac)] bg-[var(--accent-cognac)]/10 text-xs text-[var(--accent-cognac)] flex items-center justify-between gap-4"
            >
              <span>{gmailError}</span>
              <button type="button" onClick={() => fetchGmail()} className="underline font-semibold">
                Retry
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-[var(--bg-card)] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
              {loadingGmail ? (
                <div className="p-5 space-y-3">
                  {[1, 2, 3, 4].map((n) => (
                    <div key={n} className="h-16 bg-[var(--bg-surface)] animate-pulse" />
                  ))}
                </div>
              ) : gmailMessages.length === 0 ? (
                <div className="p-10 text-center space-y-2">
                  <Inbox className="w-8 h-8 mx-auto text-[var(--text-secondary)]" strokeWidth={1.3} />
                  <p className="font-display text-2xl text-[var(--text-primary)]">No matching emails</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    Try clearing the search query or compose a new message above.
                  </p>
                </div>
              ) : (
                gmailMessages.map((msg) => {
                  const active = selectedMessage?.id === msg.id;
                  return (
                    <button
                      key={msg.id}
                      type="button"
                      onClick={() => openMessage(msg.id)}
                      className={`w-full text-left p-4 space-y-1 transition-colors ${
                        active ? 'bg-[var(--bg-surface)] border-l-2 border-[var(--accent-cognac)]' : 'hover:bg-[var(--bg-surface)]/60'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-semibold text-[var(--text-primary)] truncate">
                          {msg.from}
                        </p>
                        <span className="text-[10px] font-mono-tabular text-[var(--text-secondary)] shrink-0">
                          {msg.date.slice(0, 16)}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-[var(--text-primary)] truncate">{msg.subject}</p>
                      <p className="text-xs text-[var(--text-secondary)] line-clamp-2">{msg.snippet}</p>
                    </button>
                  );
                })
              )}
            </div>

            <div className="lg:col-span-7 bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 sm:p-8 min-h-[340px]">
              {loadingDetail ? (
                <div className="space-y-4">
                  <div className="h-8 w-2/3 bg-[var(--bg-surface)] animate-pulse" />
                  <div className="h-40 bg-[var(--bg-surface)] animate-pulse" />
                </div>
              ) : !selectedMessage ? (
                <div className="h-64 flex flex-col items-center justify-center text-center space-y-2 text-[var(--text-secondary)]">
                  <Mail className="w-8 h-8" strokeWidth={1.2} />
                  <p className="font-display text-2xl text-[var(--text-primary)]">
                    Select an email to read
                  </p>
                  <p className="text-xs max-w-sm">
                    Live messages from your Gmail account appear here without saving any tokens locally.
                  </p>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="pb-4 border-b border-[var(--border-hairline)] flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <h2 className="font-display text-2xl sm:text-3xl font-medium text-[var(--text-primary)]">
                        {selectedMessage.subject}
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)]">
                        <strong className="text-[var(--text-primary)]">From:</strong> {selectedMessage.from}
                      </p>
                      {selectedMessage.to && (
                        <p className="text-xs text-[var(--text-secondary)]">
                          <strong className="text-[var(--text-primary)]">To:</strong> {selectedMessage.to}
                        </p>
                      )}
                      <p className="text-[11px] font-mono-tabular text-[var(--text-secondary)]">
                        {selectedMessage.date}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => requestTrashMessage(selectedMessage)}
                      className="px-3.5 py-2 border border-[var(--border-hairline)] hover:border-[#9E2A2B] hover:text-[#9E2A2B] text-xs uppercase tracking-[0.1em] inline-flex items-center gap-1.5"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Move to Trash</span>
                    </button>
                  </div>

                  <div className="text-sm text-[var(--text-primary)] whitespace-pre-wrap leading-relaxed max-h-[420px] overflow-y-auto">
                    {selectedMessage.bodyText}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* DRIVE TAB */}
      {tab === 'drive' && (
        <section className="space-y-6">
          <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                fetchDrive();
              }}
              className="flex flex-1 gap-2"
            >
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[var(--text-secondary)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={driveQuery}
                  onChange={(e) => setDriveQuery(e.target.value)}
                  placeholder="Search Google Drive files by name..."
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 bg-[var(--bg-inverted)] text-[var(--text-inverted)] text-xs font-medium uppercase tracking-[0.12em]"
              >
                Search
              </button>
              <button
                type="button"
                onClick={() => fetchDrive()}
                aria-label="Refresh Drive files"
                className="px-3 py-2.5 border border-[var(--border-hairline)] text-[var(--text-primary)] hover:border-[var(--accent-cognac)]"
              >
                <RefreshCw className={`w-4 h-4 ${loadingDrive ? 'animate-spin' : ''}`} />
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2.5">
              {orders.length > 0 && (
                <button
                  type="button"
                  onClick={requestSaveOrderToDrive}
                  className="px-4 py-2.5 border border-[var(--accent-cognac)] text-[var(--accent-cognac)] hover:bg-[var(--accent-cognac)] hover:text-[#FBF8F3] transition-colors text-xs font-semibold tracking-[0.1em] uppercase inline-flex items-center gap-1.5"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Save Invoice {orders[0].orderNumber}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setNoteOpen((prev) => !prev)}
                className="px-4 py-2.5 border border-[var(--text-primary)] text-[var(--text-primary)] hover:bg-[var(--bg-surface)] text-xs font-semibold tracking-[0.1em] uppercase inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Atelier Note</span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                onChange={handleFileChosen}
                className="hidden"
                aria-label="Choose file to upload to Google Drive"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="px-4 py-2.5 bg-[var(--accent-cognac)] text-[#FBF8F3] hover:bg-[var(--accent-cognac-hover)] transition-colors text-xs font-semibold tracking-[0.12em] uppercase inline-flex items-center gap-1.5"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
              </button>
            </div>
          </div>

          {noteOpen && (
            <form
              onSubmit={requestCreateNote}
              className="bg-[var(--bg-card)] border border-[var(--border-hairline)] p-6 space-y-4"
            >
              <h2 className="font-display text-2xl font-medium text-[var(--text-primary)]">
                Create Wardrobe / Styling Note in Google Drive
              </h2>
              <input
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title (e.g., Monsoon-Linen-Capsules.txt)"
                className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
              />
              <textarea
                rows={4}
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Measurements, alteration notes, or outfit pairings..."
                className="w-full px-3.5 py-2.5 text-sm border border-[var(--border-hairline)]"
              />
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-[var(--accent-cognac)] text-[#FBF8F3] text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  Save Note to Drive
                </button>
                <button
                  type="button"
                  onClick={() => setNoteOpen(false)}
                  className="px-5 py-2.5 border border-[var(--border-hairline)] text-xs uppercase tracking-[0.12em]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {renamingFile && (
            <form
              onSubmit={requestRenameDriveFile}
              className="bg-[var(--bg-card)] border border-[var(--accent-cognac)] p-5 flex flex-col sm:flex-row sm:items-center gap-3"
            >
              <span className="text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-cognac)]">
                Rename "{renamingFile.name}"
              </span>
              <input
                type="text"
                value={renameDraft}
                onChange={(e) => setRenameDraft(e.target.value)}
                className="flex-1 px-3 py-2 text-sm border border-[var(--border-hairline)]"
              />
              <div className="flex gap-2">
                <button
                  type="submit"
                  className="px-4 py-2 bg-[var(--accent-cognac)] text-[#FBF8F3] text-xs uppercase tracking-[0.12em]"
                >
                  Apply Rename
                </button>
                <button
                  type="button"
                  onClick={() => setRenamingFile(null)}
                  className="px-4 py-2 border border-[var(--border-hairline)] text-xs uppercase tracking-[0.12em]"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {driveError && (
            <div
              role="alert"
              className="p-4 border border-[var(--accent-cognac)] bg-[var(--accent-cognac)]/10 text-xs text-[var(--accent-cognac)] flex items-center justify-between gap-4"
            >
              <span>{driveError}</span>
              <button type="button" onClick={() => fetchDrive()} className="underline font-semibold">
                Retry
              </button>
            </div>
          )}

          <div className="bg-[var(--bg-card)] border border-[var(--border-hairline)] divide-y divide-[var(--border-hairline)]">
            {loadingDrive ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4].map((n) => (
                  <div key={n} className="h-14 bg-[var(--bg-surface)] animate-pulse" />
                ))}
              </div>
            ) : driveFiles.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <FolderOpen className="w-8 h-8 mx-auto text-[var(--text-secondary)]" strokeWidth={1.3} />
                <p className="font-display text-2xl text-[var(--text-primary)]">
                  No Google Drive files found
                </p>
                <p className="text-xs text-[var(--text-secondary)]">
                  Upload a document, create an atelier note, or save your latest Beau Rivage invoice.
                </p>
              </div>
            ) : (
              driveFiles.map((file) => {
                const isFolder = file.mimeType === 'application/vnd.google-apps.folder';
                return (
                  <div
                    key={file.id}
                    className="p-4 sm:px-6 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-[var(--bg-surface)]/50 transition-colors"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {isFolder ? (
                        <FolderOpen className="w-5 h-5 text-[var(--accent-cognac)] shrink-0 mt-0.5" />
                      ) : (
                        <FileText className="w-5 h-5 text-[var(--text-secondary)] shrink-0 mt-0.5" />
                      )}
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-[var(--text-primary)] truncate">
                          {file.name}
                        </p>
                        <p className="text-xs text-[var(--text-secondary)] font-mono-tabular">
                          {formatDriveBytes(file.size)} ·{' '}
                          {file.modifiedTime
                            ? new Date(file.modifiedTime).toLocaleDateString('en-IN')
                            : 'Modified recently'}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {file.webViewLink && (
                        <a
                          href={file.webViewLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 border border-[var(--border-hairline)] text-xs uppercase tracking-[0.1em] inline-flex items-center gap-1 hover:border-[var(--accent-cognac)]"
                        >
                          <span>Open</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          setRenamingFile(file);
                          setRenameDraft(file.name);
                        }}
                        className="px-3 py-1.5 border border-[var(--border-hairline)] text-xs uppercase tracking-[0.1em] inline-flex items-center gap-1 hover:border-[var(--accent-cognac)]"
                      >
                        <Pencil className="w-3 h-3" />
                        <span>Rename</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => requestDeleteDriveFile(file)}
                        className="px-3 py-1.5 border border-[var(--border-hairline)] hover:border-[#9E2A2B] hover:text-[#9E2A2B] text-xs uppercase tracking-[0.1em] inline-flex items-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      )}

      <WorkspaceConfirmModal
        open={Boolean(pendingAction)}
        title={pendingAction?.title || ''}
        description={pendingAction?.description || ''}
        details={pendingAction?.details}
        confirmLabel={pendingAction?.confirmLabel || 'Confirm'}
        destructive={pendingAction?.destructive}
        busy={executingMutation}
        onCancel={() => setPendingAction(null)}
        onConfirm={runConfirmedMutation}
      />
    </main>
  );
}
