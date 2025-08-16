import React, { useEffect, useMemo, useState } from 'react';

type Character = {
  id: string;
  name: string;
  title: string;
  imageUrl?: string;
  background?: string;
  trustLevel?: number;
};

type StoryChoice = {
  id: string;
  optionLetter: string;
  title: string;
  description: string;
  voteCount?: number;
  percentage?: number;
};

type Story = {
  id: string;
  title: string;
  chapterNumber: number;
  location?: string;
  imageUrl?: string;
  content: string;
  choices: StoryChoice[];
};

type TabKey = 'feed' | 'archive' | 'crew' | 'views' | 'uplink';

export function Popup() {
  const [tab, setTab] = useState<TabKey>('feed');
  const [story, setStory] = useState<Story | null>(null);
  const [characters, setCharacters] = useState<Character[]>([]);
  const [query, setQuery] = useState('');
  const [sailorsMode, setSailorsMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem('synapse:sailorsMode') === '1';
    } catch {
      return false;
    }
  });
  const [activeDoc, setActiveDoc] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [openOnStartup, setOpenOnStartup] = useState<boolean>(false);

  // Helper: open side panel reliably with optional path
  const openSidePanel = (path?: string) => {
    try {
      const c = (window as any).chrome;
      if (!c?.sidePanel) return false;
      if (path) c.sidePanel.setOptions?.({ path, enabled: true });
      // Prefer opening without specifying windowId; Chrome resolves current window
      const openPromise = c.sidePanel.open?.({});
      if (openPromise?.catch) openPromise.catch(() => void 0);
      return true;
    } catch (e) {
      try {
        const c = (window as any).chrome;
        // Fallback: try with current window id
        c?.windows?.getCurrent?.({}, (w: any) => {
          c?.sidePanel?.open?.({ windowId: w?.id })?.catch?.(() => void 0);
        });
        return true;
      } catch {}
    }
    // Last resort: ask background to open (still counts as user gesture from popup click)
    try {
      const c = (window as any).chrome;
      c?.runtime?.sendMessage?.({ type: 'open-sidepanel', path });
      return true;
    } catch {}
    return false;
  };

  useEffect(() => {
    // Load local sample data that mirrors Project Keystone
    fetch('/api/story.json')
      .then((r) => r.json())
      .then(setStory)
      .catch(() => void 0);
    fetch('/api/characters.json')
      .then((r) => r.json())
      .then(setCharacters)
      .catch(() => void 0);
  }, []);

  // Auto-open the Side Panel when the popup is opened (toolbar icon click)
  useEffect(() => {
    try {
  openSidePanel('sidepanel.html');
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('synapse:sailorsMode', sailorsMode ? '1' : '0');
    } catch {}
    document.body.dataset.theme = sailorsMode ? 'sailors' : 'default';
  }, [sailorsMode]);

  // Restore last viewed doc
  useEffect(() => {
    try {
      const last = localStorage.getItem('synapse:activeDoc');
      if (last) setActiveDoc(last);
    } catch {}
  }, []);

  // Load and persist the "open on startup" preference
  useEffect(() => {
    try {
      const c = (window as any).chrome;
      c?.storage?.local?.get?.(['openOnStartup'], (data: any) => {
        if (typeof data?.openOnStartup === 'boolean') setOpenOnStartup(!!data.openOnStartup);
      });
    } catch {}
  }, []);

  useEffect(() => {
    try {
      const c = (window as any).chrome;
      c?.storage?.local?.set?.({ openOnStartup });
    } catch {}
  }, [openOnStartup]);

  const openDoc = (url: string) => {
    setActiveDoc(url);
    try {
      localStorage.setItem('synapse:activeDoc', url);
    } catch {}
    // Bring up the side panel for a roomier read
    openSidePanel('sidepanel.html');
  };

  const closeDoc = () => {
    setActiveDoc(null);
    try {
      localStorage.removeItem('synapse:activeDoc');
    } catch {}
  setModalOpen(false);
  };

  const docLabel = (url: string) => {
    if (url.includes('synapse-sailors-dossier')) return 'Dossier: The Synapse Sailors';
    if (url.includes('synapse-spark-of-rebellion-lore-guide')) return 'Spark of Rebellion — Lore Guide';
    if (url.includes('synapse_studios_developer_roster')) return 'Synapse Studios — Developer Roster';
    if (url.includes('forgotten-library')) return 'The Forgotten Library';
    return 'Document';
  };

  const filtered = useMemo(() => {
    if (!query) return characters;
    const q = query.toLowerCase();
    return characters.filter(
      (c) => c.name.toLowerCase().includes(q) || c.title.toLowerCase().includes(q)
    );
  }, [characters, query]);
  return (
    <div className="app popup-size">
      <header className="header">
        <div className="title">SYNAPSE TERMINAL</div>
        <div className="subtitle">
          <span className="dot" /> Transmission Feed: ONLINE
        </div>
        <div style={{ marginTop: 8 }}>
          <button
            className="link-btn"
            onClick={() => {
              openSidePanel('sidepanel.html');
            }}
          >
            Open Sidebar
          </button>
        </div>
      </header>
      <nav className="tabs">
        <button className={`tab ${tab === 'feed' ? 'active' : ''}`} onClick={() => setTab('feed')}>
          Signal Feed
        </button>
        <button
          className={`tab ${tab === 'archive' ? 'active' : ''}`}
          onClick={() => setTab('archive')}
        >
          Deep Archive
        </button>
        <button className={`tab ${tab === 'crew' ? 'active' : ''}`} onClick={() => setTab('crew')}>
          Crew Roster
        </button>
        <button className={`tab ${tab === 'views' ? 'active' : ''}`} onClick={() => setTab('views')}>
          Views
        </button>
        <button
          className={`tab ${tab === 'uplink' ? 'active' : ''}`}
          onClick={() => setTab('uplink')}
        >
          Uplink
        </button>
      </nav>
      <section className="panel">
        {tab === 'feed' && (
          <>
            <div className="card">
              <div className="card-title">{story ? story.title : 'Transmission: Loading…'}</div>
              <div className="card-body">{story ? story.content : 'Decrypting packet…'}</div>
            </div>
            {story && story.choices?.length > 0 && (
              <div className="card">
                <div className="card-title">Community Vote</div>
                <div className="card-body">
                  {story.choices.map((ch) => (
                    <div key={ch.id} style={{ marginBottom: 8 }}>
                      <strong>
                        {ch.optionLetter}. {ch.title}
                      </strong>
                      <div style={{ fontSize: 12, opacity: 0.9 }}>{ch.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}

        {tab === 'archive' && (
          <>
            <div className="card">
              <div className="card-title">Deep Archive</div>
              <div className="card-body">
                <input
                  placeholder="Search characters…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: 6,
                    border: '1px solid rgba(41,182,246,0.35)',
                    background: 'transparent',
                    color: 'var(--fg)',
                  }}
                />
              </div>
            </div>
            {filtered.map((c) => (
              <div className="card" key={c.id}>
                <div className="card-title">{c.name}</div>
                <div
                  className="card-body"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '48px 1fr',
                    gap: 12,
                    alignItems: 'center',
                  }}
                >
                  {c.imageUrl ? (
                    <img
                      loading="lazy"
                      src={c.imageUrl}
                      alt={c.name}
                      width="48"
                      height="48"
                      style={{ borderRadius: 8, objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 8,
                        background: 'rgba(41,182,246,0.2)',
                      }}
                    />
                  )}
                  <div>
                    <div style={{ fontSize: 12, opacity: 0.9 }}>{c.title}</div>
                    {c.background && <div style={{ marginTop: 6 }}>{c.background}</div>}
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'crew' && (
          <>
            {characters.map((c) => (
              <div className="card" key={c.id}>
                <div className="card-title">{c.name}</div>
                <div
                  className="card-body"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '48px 1fr',
                    gap: 12,
                    alignItems: 'center',
                  }}
                >
                  {c.imageUrl ? (
                    <img
                      loading="lazy"
                      src={c.imageUrl}
                      alt={c.name}
                      width="48"
                      height="48"
                      style={{ borderRadius: 8, objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      style={{
                        width: 48,
                        height: 48,
                        borderRadius: 8,
                        background: 'rgba(41,182,246,0.2)',
                      }}
                    />
                  )}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div style={{ fontSize: 12, opacity: 0.9 }}>{c.title}</div>
                    {typeof c.trustLevel === 'number' && (
                      <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--yellow)' }}>
                        Trust {c.trustLevel}%
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </>
        )}

        {tab === 'views' && (
          <>
            <div className="card">
              <div className="card-title">Switchable Themes</div>
              <div className="card-body" style={{ display: 'grid', gap: 8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={sailorsMode}
                    onChange={(e) => setSailorsMode(e.target.checked)}
                  />
                  Enable "Synapse Sailors" mode (YA-friendly)
                </label>
                <div style={{ fontSize: 12, opacity: 0.9 }}>
                  This mode brightens colors and uses a playful vibe inspired by the Synapse Sailors — Maya, Kenji, and Lex.
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Behavior</div>
              <div className="card-body" style={{ display: 'grid', gap: 8 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="checkbox"
                    checked={openOnStartup}
                    onChange={(e) => setOpenOnStartup(e.target.checked)}
                  />
                  Open side panel on browser startup (optional)
                </label>
                <div style={{ fontSize: 12, opacity: 0.8 }}>
                  When enabled, the Synapse Terminal side panel opens after Chrome starts.
                </div>
              </div>
            </div>

            <div className="card">
              <div className="card-title">Source Material</div>
              <div className="card-body" style={{ display: 'grid', gap: 10 }}>
                <button className="link-btn" onClick={() => openDoc('/api/docs/synapse-sailors-dossier.html')}>Dossier: The Synapse Sailors</button>
                <button className="pill" onClick={() => openDoc('/api/docs/synapse-spark-of-rebellion-lore-guide.html')}>Lore Guide</button>
                <button className="pill" onClick={() => openDoc('/api/docs/synapse_studios_developer_roster.html')}>Developer Roster</button>
                <button className="pill" onClick={() => openDoc('/api/docs/forgotten-library.html')}>Forgotten Library</button>
                {activeDoc && (
                  <div className="doc-view">
                    <div className="doc-view-header">
                      <div className="doc-title">{docLabel(activeDoc)}</div>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="pill" onClick={() => setModalOpen(true)} title="Expand" aria-label="Expand">Expand</button>
                        <button className="close-btn" aria-label="Close" title="Close" onClick={closeDoc}>
                          ×
                        </button>
                      </div>
                    </div>
                    <iframe
                      title="Document Viewer"
                      src={activeDoc}
                      className="doc-iframe"
                    />
                  </div>
                )}
              </div>
            </div>

            <div className="card">
              <div className="card-title">Synapse Sailors — Profile</div>
              <div className="card-body" style={{ display: 'grid', gap: 10 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <img src="/images/sailors.png" alt="Synapse Sailors" className="avatar" width={64} height={64} />
                  <div>
                    <div style={{ fontWeight: 600 }}>Maya // Kenji // Lex</div>
                    <div className="pill">Second Union</div>
                  </div>
                </div>
                <div style={{ fontSize: 12, opacity: 0.9 }}>
                  A balanced, versatile unit embodying the core Synapse principles. See the Dossier for full details.
                </div>
                <div>
                  <button className="link-btn" onClick={() => openDoc('/api/docs/synapse-sailors-dossier.html')}>Read Dossier</button>
                </div>
              </div>
            </div>
          </>
        )}

        {tab === 'uplink' && (
          <div className="card">
            <div className="card-title">Community Uplink</div>
            <div className="card-body" style={{ display: 'grid', gap: 10 }}>
              <div style={{ fontSize: 12, opacity: 0.9 }}>
                Send a theory, vote, or attach a link to your work. Your recent packets will appear below.
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <button
                  className="link-btn"
                  onClick={() => {
          openSidePanel('uplink.html');
                  }}
                >
                  Open Uplink in Sidebar
                </button>
                <button
                  className="pill"
                  onClick={() => {
                    try {
                      const c = (window as any).chrome;
                      // Fallback: open the uplink page in a new tab
                      c?.tabs?.create?.({ url: c?.runtime?.getURL?.('uplink.html') });
                    } catch {}
                  }}
                >
                  Open in Tab
                </button>
              </div>
            </div>
          </div>
        )}
      </section>
      {modalOpen && activeDoc && (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={docLabel(activeDoc)} onClick={(e) => { if (e.target === e.currentTarget) setModalOpen(false); }}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title">{docLabel(activeDoc)}</div>
              <button className="close-btn" aria-label="Close" title="Close" onClick={() => setModalOpen(false)}>×</button>
            </div>
            <div className="modal-body">
              <iframe title="Document Viewer (Modal)" src={activeDoc} className="modal-iframe" />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
