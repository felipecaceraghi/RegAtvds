export function parseTrustedIPList(env?: string) {
  return (env || '127.0.0.1').split(',').map(s => s.trim())
}
