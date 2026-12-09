import { describe, expect, it } from 'vitest';
import { detectPlatform } from '../lib/install';

const UA = {
  iphoneSafari: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1',
  iphoneChrome: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0 Mobile/15E148 Safari/604.1',
  iphoneInstagram: 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0',
  ipadOS: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15',
  android: 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36',
  mac: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36',
};

describe('install platform detection', () => {
  it('spots iPhone Safari', () => expect(detectPlatform(UA.iphoneSafari, 5, 'iPhone')).toBe('ios-safari'));
  it('sends iPhone Chrome and in-app browsers to Safari', () => {
    expect(detectPlatform(UA.iphoneChrome, 5, 'iPhone')).toBe('ios-other');
    expect(detectPlatform(UA.iphoneInstagram, 5, 'iPhone')).toBe('ios-other');
  });
  it('treats an iPad (which says Mac) as iOS', () => expect(detectPlatform(UA.ipadOS, 5, 'MacIntel')).toBe('ios-safari'));
  it('spots Android', () => expect(detectPlatform(UA.android, 5, 'Linux armv8l')).toBe('android'));
  it('treats a Mac as desktop', () => expect(detectPlatform(UA.mac, 0, 'MacIntel')).toBe('desktop'));
});
