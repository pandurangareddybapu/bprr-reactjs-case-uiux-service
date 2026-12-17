/**
 * Platform-neutral PKCE helpers (RFC 7636). The SHA-256 and random-byte
 * primitives are injected: WebCrypto on web, expo-crypto on mobile.
 */
export interface CryptoPrimitives {
  randomBytes(length: number): Uint8Array;
  sha256(data: string): Promise<Uint8Array>;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';

export function base64UrlEncode(bytes: Uint8Array): string {
  let out = '';
  let i = 0;
  for (; i + 2 < bytes.length; i += 3) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8) | bytes[i + 2]!;
    out += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]! + B64[(n >> 6) & 63]! + B64[n & 63]!;
  }
  const rest = bytes.length - i;
  if (rest === 1) {
    const n = bytes[i]! << 16;
    out += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]!;
  } else if (rest === 2) {
    const n = (bytes[i]! << 16) | (bytes[i + 1]! << 8);
    out += B64[(n >> 18) & 63]! + B64[(n >> 12) & 63]! + B64[(n >> 6) & 63]!;
  }
  return out;
}

export interface PkcePair {
  codeVerifier: string;
  codeChallenge: string;
  method: 'S256';
}

export async function createPkcePair(crypto: CryptoPrimitives): Promise<PkcePair> {
  const codeVerifier = base64UrlEncode(crypto.randomBytes(32));
  const codeChallenge = base64UrlEncode(await crypto.sha256(codeVerifier));
  return { codeVerifier, codeChallenge, method: 'S256' };
}

export interface OidcConfig {
  issuer: string;
  clientId: string;
  redirectUri: string;
  scopes: readonly string[];
}

export function buildAuthorizationUrl(
  authorizationEndpoint: string,
  config: OidcConfig,
  pkce: PkcePair,
  state: string,
): string {
  const params = new URLSearchParams({
    response_type: 'code',
    client_id: config.clientId,
    redirect_uri: config.redirectUri,
    scope: config.scopes.join(' '),
    state,
    code_challenge: pkce.codeChallenge,
    code_challenge_method: pkce.method,
  });
  return `${authorizationEndpoint}?${params.toString()}`;
}
