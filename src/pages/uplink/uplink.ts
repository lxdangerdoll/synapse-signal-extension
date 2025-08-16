const LS_KEY = 'synapse_uplink_packets_v1';
const el = (id: string) =>
  document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement | null;

type UplinkPacket = {
  handle?: string;
  story?: string;
  title?: string;
  content?: string;
  link?: string;
  ts: number;
};

function readAll(): UplinkPacket[] {
  try {
    return JSON.parse(localStorage.getItem(LS_KEY) || '[]') as UplinkPacket[];
  } catch {
    return [];
  }
}
function writeAll(arr: UplinkPacket[]) {
  localStorage.setItem(LS_KEY, JSON.stringify(arr));
}

function render() {
  const list = document.getElementById('list')!;
  const data = readAll().slice().reverse();
  list.innerHTML = '';
  if (!data.length) {
    list.innerHTML =
      '<div class="item"><div class="ph"></div><div><strong>No transmissions yet</strong><div class="meta">Your packets will appear here.</div></div></div>';
    return;
  }
  for (const p of data) {
    const node = document.createElement('div');
    node.className = 'item';
    node.innerHTML = `
      <div class="ph" aria-hidden="true"></div>
      <div>
        <div style="display:flex; gap:8px; align-items:center;">
          <strong>${p.title || 'Untitled'}</strong>
          <span class="badge">${p.story}</span>
          <span class="meta" style="margin-left:auto">${new Date(p.ts).toLocaleString()}</span>
        </div>
        <div class="meta">${p.handle || ''} ${p.link ? '• <a href="' + p.link + '" target="_blank" style="color:var(--cyan)">link</a>' : ''}</div>
        <div style="margin-top:6px; white-space:pre-wrap;">${p.content || ''}</div>
      </div>`;
    list.appendChild(node);
  }
}

function transmit() {
  const handle = el('handle') as HTMLInputElement;
  const story = el('story') as HTMLSelectElement;
  const title = el('title') as HTMLInputElement;
  const content = el('content') as HTMLTextAreaElement;
  const link = el('link') as HTMLInputElement;
  const packet: UplinkPacket = {
    handle: handle?.value.trim(),
    story: story?.value,
    title: title?.value.trim(),
    content: content?.value.trim(),
    link: link?.value.trim(),
    ts: Date.now(),
  };
  const all = readAll();
  all.push(packet);
  writeAll(all);
  render();
  // Toast
  try {
    const toast = document.createElement('div');
    toast.textContent = 'Transmission sent';
    Object.assign(toast.style, {
      position: 'fixed',
      bottom: '16px',
      right: '16px',
      background: 'rgba(0,0,0,0.75)',
      color: 'white',
      padding: '10px 12px',
      borderRadius: '8px',
      border: '1px solid rgba(0,255,255,0.35)',
      zIndex: '9999',
      fontFamily: 'Inter, system-ui, Segoe UI, Roboto',
    } as CSSStyleDeclaration);
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 1800);
  } catch (e) { /* noop */ }
  try {
    chrome?.runtime?.sendMessage?.({ type: 'uplink:new-packet' });
  } catch (e) { /* noop */ }
  if (title) title.value = '';
  if (content) content.value = '';
  if (link) link.value = '';
}

function exportJSON() {
  const data = readAll();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'synapse-uplink.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

function clearAll() {
  if (confirm('Clear all locally stored packets?')) {
    writeAll([]);
    render();
  }
}

function wire() {
  document.getElementById('sendBtn')?.addEventListener('click', transmit);
  document.getElementById('exportBtn')?.addEventListener('click', exportJSON);
  document.getElementById('clearBtn')?.addEventListener('click', clearAll);
  // Close handler: try to open the side panel; fall back to navigating to the sidepanel HTML
  document.getElementById('closeBtn')?.addEventListener('click', async () => {
    const tryOpenPanel = async () => {
      try {
        // Preferred: open the side panel for the current window
        // Path can be switched if this page is used for deep-linking later
        chrome.sidePanel?.setOptions?.({ path: 'sidepanel.html', enabled: true });
        await chrome.sidePanel?.open?.({ windowId: chrome.windows.WINDOW_ID_CURRENT });
        return true;
      } catch (e) {
        console.warn('Close->open side panel failed directly', e);
        return false;
      }
    };
    const tryBackground = async () => {
      try {
        await chrome.runtime?.sendMessage?.({ type: 'open-sidepanel', path: 'sidepanel.html' });
        return true;
      } catch (e) {
        console.warn('Close->background open message failed', e);
        return false;
      }
    };
    const tryNavigate = () => {
      try {
        const url = chrome?.runtime?.getURL?.('sidepanel.html');
        if (url) location.href = url;
      } catch {}
    };
    if (!(await tryOpenPanel())) {
      if (!(await tryBackground())) {
        tryNavigate();
      }
    }
  });
  render();
}

document.addEventListener('DOMContentLoaded', wire);
