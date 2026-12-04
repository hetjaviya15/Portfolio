export function keyboardPlatform(nav = globalThis.navigator) {
  const platform = nav?.userAgentData?.platform || nav?.platform || nav?.userAgent || '';
  if (/android|iphone|ipad|ipod/i.test(platform) || nav?.userAgentData?.mobile ||
      (/mac/i.test(platform) && nav?.maxTouchPoints > 1)) return 'mobile';
  if (/mac/i.test(platform)) return 'mac';
  if (/win|linux|cros/i.test(platform)) return 'pc';
  return 'unknown';
}
