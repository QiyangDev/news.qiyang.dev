function encodeAuthPart(value: string) {
  try {
    return encodeURIComponent(decodeURIComponent(value))
  } catch {
    return encodeURIComponent(value)
  }
}

export function normalizeDatabaseUrl(value: string) {
  const protocolEnd = value.indexOf("://")

  if (protocolEnd === -1) {
    return value
  }

  const authStart = protocolEnd + 3
  const authEnd = value.indexOf("@", authStart)

  if (authEnd === -1) {
    return value
  }

  const auth = value.slice(authStart, authEnd)
  const separator = auth.indexOf(":")

  if (separator === -1) {
    return value
  }

  const username = auth.slice(0, separator)
  const password = auth.slice(separator + 1)
  const normalizedAuth = `${encodeAuthPart(username)}:${encodeAuthPart(password)}`

  return `${value.slice(0, authStart)}${normalizedAuth}${value.slice(authEnd)}`
}
