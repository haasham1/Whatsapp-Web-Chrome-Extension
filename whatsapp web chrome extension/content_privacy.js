if (typeof browser == "undefined") {
	globalThis.browser = chrome;
}

const styleIdentifier = "pfwa";
const settingsIdentifier = "settings";

function removeStyleById(id) {
	const el = document.getElementById(id);
	if (el && el.parentNode) {
		el.parentNode.removeChild(el);
	}
}

function removeAllStyles() {
	const els = document.getElementsByClassName(styleIdentifier);
	while (els.length > 0) {
		els[0].parentNode.removeChild(els[0]);
	}
}

function addStyleById(id) {
	if (document.getElementById(id)) return;
	const link = document.createElement('link');
	link.id = id;
	link.className = styleIdentifier;
	link.href = browser.runtime.getURL('css/' + id + '.css');
	link.type = 'text/css';
	link.rel = 'stylesheet';
	document.getElementsByTagName('head')[0].appendChild(link);
}

// variable style
function addVarStyle([varName, value]) {
	if (document.getElementById(varName)) removeStyleById(varName);
	const kebabize = (str) => str.replace(/[A-Z]+(?![a-z])|[A-Z]/g, (s, ofs) => (ofs ? '-' : '') + s.toLowerCase());
	const innerText = `\n  #whatsapp-web body {\n    --${kebabize(varName)}: ${value};\n  }\n  `;
	const varStyleEl = document.getElementById(varName);
	if (varStyleEl) {
		varStyleEl.innerText = innerText;
		return;
	}
	const styleEl = document.createElement('style');
	styleEl.id = varName;
	styleEl.className = 'pfwa-variables';
	styleEl.innerText = innerText;
	document.getElementsByTagName('head')[0].appendChild(styleEl);
}

function updateStyles(changes) {
	browser.storage.sync.get([settingsIdentifier]).then((result) => {
		if (result == null || !result.settings?.on) {
			removeAllStyles();
			if (timers?.timerObj) removeTimer();
			return;
		}
		const styles = Object.keys(result.settings.styles || {});
		styles.forEach((style) => {
			if (result.settings.styles[style]) addStyleById(style); else removeStyleById(style);
		});
		const varStyles = Object.entries(result.settings.varStyles || {});
		varStyles.forEach(addVarStyle);
		setBlurOnIdle(changes, result);
	});
}

// Update styles on setting change
browser.storage.onChanged.addListener((changes, area) => {
	if (area === 'sync' && changes.settings != null) updateStyles(changes);
});

// Initial update once page loaded
updateStyles();

// ---- Blur on idle helpers ----
const timer = (opts) => {
	const options = opts || {};
	const idleCallback = options.idleCallback || function () {};
	const activeCallback = options.activeCallback || function () {};
	const idleTime = options.idleTime || 15000;
	const events = options.events || ['pointermove', 'pointerdown', 'keydown'];
	let isActive = true;
	let isEnabled = true;
	let t;
	function addOrRemoveEvents(method) { events.forEach((e) => document[method](e, triggerActive)); }
	function enable() { isEnabled = true; addOrRemoveEvents('addEventListener'); triggerActive(); }
	function triggerActive() { if (!isActive) { isActive = true; activeCallback(); } clearTimeout(t); t = setTimeout(triggerIdle, idleTime); }
	function triggerIdle() { if (!isActive) return; isActive = false; idleCallback(); }
	function disable() { isActive = true; isEnabled = false; clearTimeout(t); addOrRemoveEvents('removeEventListener'); }
	return { isEnabled: () => isEnabled, enable, disable, triggerActive, triggerIdle };
};

const timers = {};
const blurBody = () => { document.body.style.filter = 'blur(var(--wi-blur)) grayscale(1)'; document.body.style.transition = 'filter .3s linear'; };
const unblurBody = () => { document.body.style.filter = ''; };
const removeTimer = () => { try { timers.timerObj?.triggerActive(); timers.timerObj?.disable(); } finally { delete timers.timerObj; } };

function setBlurOnIdle(changes, result) {
	const previousState = changes?.settings?.oldValue?.blurOnIdle;
	const currentState = changes?.settings?.newValue?.blurOnIdle ?? result.settings?.blurOnIdle;
	const isPreviousEnabled = previousState?.isEnabled;
	const isCurrentEnabled = currentState?.isEnabled;
	const isBlurOnIdleChanged = isPreviousEnabled !== isCurrentEnabled;
	const isIdleTimeoutChanged = previousState?.idleTimeout !== currentState?.idleTimeout;
	if (isCurrentEnabled && (isBlurOnIdleChanged || changes?.settings?.oldValue?.on === false)) {
		if (timers?.timerObj) removeTimer();
		const newTimer = timer({ idleCallback: blurBody, activeCallback: unblurBody, idleTime: parseInt(currentState?.idleTimeout * 1000 || 15000) });
		timers.timerObj = newTimer; timers.timerObj.enable();
	} else if (isCurrentEnabled && !isBlurOnIdleChanged) {
		if (isIdleTimeoutChanged) {
			if (timers?.timerObj) removeTimer();
			const newTimer = timer({ idleCallback: blurBody, activeCallback: unblurBody, idleTime: parseInt(currentState?.idleTimeout * 1000 || 15000) });
			timers.timerObj = newTimer; timers.timerObj.enable();
		}
	} else if (isCurrentEnabled === false && isBlurOnIdleChanged) {
		if (timers?.timerObj) removeTimer();
	}
}
