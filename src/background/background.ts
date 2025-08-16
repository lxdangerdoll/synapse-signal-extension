// Background service worker for MV3
chrome.runtime.onInstalled.addListener(() => {
  console.log('Synapse Terminal installed');
  try {
    // Ensure the default path is set and side panel is enabled
    chrome.sidePanel?.setOptions?.({ path: 'sidepanel.html', enabled: true });
  } catch (e) {
    console.warn('Side panel setOptions failed', e);
  }
});

chrome.alarms.create('synapse-ping', { periodInMinutes: 30 });
chrome.alarms.onAlarm.addListener((alarm: { name: string }) => {
  if (alarm.name === 'synapse-ping') {
    console.debug('Ping from Synapse Terminal');
  }
});

// Respect user opt-in on startup: show a notification they can click to open the panel (user gesture)
try {
  chrome.runtime.onStartup.addListener(() => {
    chrome.storage?.local?.get?.(['openOnStartup'], (data: { openOnStartup?: boolean }) => {
      if (data?.openOnStartup) {
        const id = 'synapse-startup';
        chrome.notifications?.create?.(id, {
          type: 'basic',
          iconUrl: 'icons/icon-128.png',
          title: 'Synapse Terminal',
          message: 'Click to open the Side Panel',
          priority: 2,
          requireInteraction: true,
        });
        const openPanel = () => {
          try {
            chrome.sidePanel?.setOptions?.({ path: 'sidepanel.html', enabled: true });
            chrome.sidePanel?.open?.({ windowId: chrome.windows.WINDOW_ID_CURRENT });
          } catch (e) {
            console.warn('Side panel open from notification failed', e);
          }
        };
  chrome.notifications?.onClicked?.addListener?.((nid: string) => {
          if (nid === id) openPanel();
        });
      }
    });
  });
} catch (e) {
  console.warn('onStartup registration failed', e);
}

// If user clicks the extension icon (and popup is not used), open the side panel directly
try {
  chrome.action?.onClicked?.addListener?.(() => {
    try {
      chrome.sidePanel?.setOptions?.({ path: 'sidepanel.html', enabled: true });
      chrome.sidePanel?.open?.({ windowId: chrome.windows.WINDOW_ID_CURRENT });
    } catch (e) {
      console.warn('Side panel open on action click failed', e);
    }
  });
} catch (e) { /* noop */ }

// Simple badge notification when a new uplink packet is saved from the Uplink page
chrome.runtime.onMessage.addListener((msg: { type?: string; path?: string }) => {
  if (msg?.type === 'uplink:new-packet') {
    try {
      chrome.action.setBadgeText({ text: '•' });
      chrome.action.setBadgeBackgroundColor({ color: '#29b6f6' });
      setTimeout(() => chrome.action.setBadgeText({ text: '' }), 4000);
    } catch (e) {
      console.warn('Badge set failed', e);
    }
  }
  if (msg?.type === 'open-sidepanel') {
    try {
      if (msg?.path) chrome.sidePanel?.setOptions?.({ path: msg.path, enabled: true });
      chrome.sidePanel?.open?.({ windowId: chrome.windows.WINDOW_ID_CURRENT });
    } catch (e) {
      console.warn('open-sidepanel via background failed', e);
    }
  }
});
