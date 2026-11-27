import type { AccessToken, TokenCredential } from '@azure/identity';

/**
 * Entra ID bearer tokens for Azure OpenAI resources, including ones with key
 * authentication disabled. Tokens are cached until shortly before expiry and
 * never logged.
 */
export const cognitiveServicesScope = 'https://cognitiveservices.azure.com/.default';
const refreshMarginMs = 5 * 60 * 1000;

export type EntraIdentity =
  | { mode: 'secret'; tenantId: string; clientId: string; clientSecret: string }
  | { mode: 'certificate'; tenantId: string; clientId: string; certificatePem: string }
  | { mode: 'managed-identity'; clientId?: string }
  | { mode: 'azure-cli'; tenantId?: string };

export type TokenProvider = () => Promise<string>;

async function credential(identity: EntraIdentity): Promise<TokenCredential> {
  const azure = await import('@azure/identity');
  switch (identity.mode) {
    case 'secret': return new azure.ClientSecretCredential(identity.tenantId, identity.clientId, identity.clientSecret);
    case 'certificate': return new azure.ClientCertificateCredential(identity.tenantId, identity.clientId, { certificate: identity.certificatePem });
    case 'managed-identity': return identity.clientId ? new azure.ManagedIdentityCredential({ clientId: identity.clientId }) : new azure.ManagedIdentityCredential();
    case 'azure-cli': return new azure.AzureCliCredential(identity.tenantId ? { tenantId: identity.tenantId } : {});
  }
}

export function entraTokenProvider(identity: EntraIdentity): TokenProvider {
  let source: Promise<TokenCredential> | undefined;
  let cached: AccessToken | null = null;
  return async () => {
    if (!cached || cached.expiresOnTimestamp - Date.now() < refreshMarginMs) {
      source ??= credential(identity);
      cached = await (await source).getToken(cognitiveServicesScope);
      if (!cached?.token) throw new Error('Entra ID did not return an access token.');
    }
    return cached.token;
  };
}

/** Accepts a PEM given directly (real or "\n"-escaped newlines) or base64-encoded on one line. */
export function decodeCertificatePem(value: string): string | null {
  const pem = value.includes('-----BEGIN') ? value.replace(/\\n/g, '\n') : Buffer.from(value, 'base64').toString('utf8');
  return /-----BEGIN [A-Z ]*PRIVATE KEY-----/.test(pem) ? pem : null;
}
