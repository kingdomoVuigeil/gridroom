// Keep elapsed play time in the round save. Never count time away from the tab.
export class PlayTimer {
  constructor(now = () => performance.now()) {
    this.now = now;
    this.running = false;
    this.visible = true;
    this.since = null;
  }
  load(value, running = true) {
    this.ms = Number.isFinite(value) && value >= 0 ? value : running ? 0 : null;
    this.running = running;
    this.since = running && this.visible ? this.now() : null;
  }
  read() {
    if (this.since === null) return this.ms;
    return this.ms + Math.max(0, this.now() - this.since);
  }
  set(running, visible = this.visible) {
    this.ms = this.read();
    this.running = running;
    this.visible = visible;
    this.since = running && visible ? this.now() : null;
  }
  watch(save) {
    const update = visible => {
      if (visible === this.visible) return;
      this.set(this.running, visible);
      if (!visible && this.running) save();
    };
    this.visible = !document.hidden;
    document.addEventListener('visibilitychange', () => update(!document.hidden));
    window.addEventListener('pagehide', () => update(false));
    window.addEventListener('pageshow', () => update(!document.hidden));
  }
}

export function timeText(ms) {
  if (!Number.isFinite(ms)) return 'Time unavailable';
  const seconds = Math.floor(ms / 1000);
  const two = n => String(n).padStart(2, '0');
  return (seconds >= 3600 ? Math.floor(seconds/3600) + ':' + two(Math.floor(seconds/60)%60)
    : Math.floor(seconds/60)) + ':' + two(seconds%60);
}
export function counted(n, label, plural = label + 's') {
  return n + ' ' + (n === 1 ? label : plural);
}
export const shareIcon = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m8 10 8-5M8 14l8 5"/><circle cx="5.5" cy="12" r="3"/><circle cx="18.5" cy="4.5" r="3"/><circle cx="18.5" cy="19.5" r="3"/></svg>';

export function shareResult(title, lines, status, device = navigator, href = location.href) {
  const link = new URL('./', href).href;
  const text = [title, ...lines].join('\n');
  return deliver({title, text, url:link}, text+'\n'+link, status, device);
}

// Keep the game link inside the message so a target cannot select just the URL field.
export function shareTextResult(title, lines, status, {copyOnly=false,device=navigator,href=location.href}={}) {
  const text = [title, ...lines, new URL('./',href).href].join('\n');
  return deliver(copyOnly ? null : {text}, text, status, device);
}

async function deliver(payload, message, status, device) {
  status.textContent = '';
  if (payload && typeof device.share === 'function') {
    try {
      await device.share(payload);
      return;
    } catch (error) {
      if (error?.name === 'AbortError') return;
    }
  }
  try {
    await device.clipboard.writeText(message);
    status.textContent = 'Result and game link copied to clipboard.';
  } catch {
    status.textContent = 'Select and copy your result below.';
    const box = status.ownerDocument.createElement('textarea');
    box.setAttribute('aria-label', 'Result to copy');
    box.readOnly = true;
    box.rows = Math.min(12,message.split('\n').length + 1);
    box.value = message;
    status.append(box);
    box.focus();
    box.select();
  }
}
