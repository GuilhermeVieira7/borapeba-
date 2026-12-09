/**
 * Informações que qualquer site pode ler do navegador SEM pedir permissão.
 * Usadas no painel de conscientização para mostrar o que fica exposto por padrão.
 */
export interface DeviceSnapshot {
  browser: string;
  os: string;
  screen: string;
  viewport: string;
  pixelRatio: number;
  language: string;
  timezone: string;
  touch: boolean;
  cores?: number;
  online: boolean;
}

export function readDeviceSnapshot(): DeviceSnapshot {
  const ua = navigator.userAgent;
  return {
    browser: detectBrowser(ua),
    os: detectOS(ua),
    screen: `${window.screen.width} × ${window.screen.height}`,
    viewport: `${window.innerWidth} × ${window.innerHeight}`,
    pixelRatio: Math.round(window.devicePixelRatio * 100) / 100,
    language: navigator.language,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    touch: navigator.maxTouchPoints > 0,
    cores: navigator.hardwareConcurrency || undefined,
    online: navigator.onLine,
  };
}

function version(ua: string, re: RegExp) {
  const m = ua.match(re);
  return m ? ` ${m[1]}` : "";
}

export function detectBrowser(ua: string) {
  if (/SamsungBrowser/i.test(ua)) return `Samsung Internet${version(ua, /SamsungBrowser\/(\d+)/)}`;
  if (/Edg\//.test(ua)) return `Microsoft Edge${version(ua, /Edg\/(\d+)/)}`;
  if (/OPR\//.test(ua)) return `Opera${version(ua, /OPR\/(\d+)/)}`;
  if (/Firefox|FxiOS/.test(ua)) return `Firefox${version(ua, /(?:Firefox|FxiOS)\/(\d+)/)}`;
  if (/CriOS/.test(ua)) return `Chrome (iOS)${version(ua, /CriOS\/(\d+)/)}`;
  if (/Chrome\//.test(ua)) return `Chrome${version(ua, /Chrome\/(\d+)/)}`;
  if (/Safari\//.test(ua)) return `Safari${version(ua, /Version\/(\d+(?:\.\d+)?)/)}`;
  return "Navegador não identificado";
}

export function detectOS(ua: string) {
  if (/iPhone|iPad|iPod/.test(ua)) return `iOS${version(ua, /OS (\d+[_\d]*)/).replace(/_/g, ".")}`;
  if (/Android/.test(ua)) return `Android${version(ua, /Android (\d+(?:\.\d+)?)/)}`;
  if (/Windows NT/.test(ua)) return "Windows";
  if (/Mac OS X/.test(ua)) return navigator.maxTouchPoints > 1 ? "iPadOS" : "macOS";
  if (/CrOS/.test(ua)) return "ChromeOS";
  if (/Linux/.test(ua)) return "Linux";
  return "Sistema não identificado";
}
