// Minimal ambient Chrome typings to avoid explicit any usage in code where guards exist
// This is intentionally partial; code uses optional chaining for feature detection
declare const chrome: {
	runtime: {
		onInstalled: { addListener(cb: () => void): void };
		onStartup: { addListener(cb: () => void): void };
		onMessage: { addListener(cb: (msg: { type?: string; path?: string }) => void): void };
		getURL?: (path: string) => string;
		sendMessage?: (msg: unknown) => void | Promise<void>;
	};
	sidePanel?: {
		setOptions?: (opts: { path?: string; enabled?: boolean }) => void;
		open?: (opts: { windowId?: number } | {}) => Promise<void> | void;
	};
	windows: { WINDOW_ID_CURRENT: number; getCurrent?: (opts: {}, cb: (w: { id?: number } | null) => void) => void };
	action: {
		onClicked?: { addListener(cb: () => void): void };
		setBadgeText: (o: { text: string }) => void;
		setBadgeBackgroundColor: (o: { color: string }) => void;
	};
	alarms: {
		create: (name: string, opts: { periodInMinutes: number }) => void;
		onAlarm: { addListener(cb: (alarm: { name: string }) => void): void };
	};
	notifications?: {
		create?: (id: string, opts: { type: 'basic'; iconUrl: string; title: string; message: string; priority?: number; requireInteraction?: boolean }) => void;
		onClicked?: { addListener(cb: (notificationId: string) => void): void };
	};
	storage?: { local?: { get?: (keys: string[], cb: (data: { [k: string]: unknown }) => void) => void; set?: (data: { [k: string]: unknown }) => void } };
	tabs?: { create?: (o: { url: string }) => void };
};
