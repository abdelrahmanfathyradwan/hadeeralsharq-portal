import { google } from 'googleapis'

export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/webmasters.readonly',
  'https://www.googleapis.com/auth/analytics.readonly',
]

export type GoogleCredentials = {
  clientId: string
  clientSecret: string
  refreshToken: string
}

/** Reads the Google OAuth 2.0 env vars used to refresh access tokens. */
export function getGoogleCredentials(): GoogleCredentials | null {
  const clientId = process.env.GOOGLE_CLIENT_ID?.trim()
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET?.trim()
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN?.trim()
  if (!clientId || !clientSecret || !refreshToken) return null
  return { clientId, clientSecret, refreshToken }
}

export type GoogleAuthClient = InstanceType<typeof google.auth.OAuth2>

export function getGoogleAuth(): GoogleAuthClient | null {
  const credentials = getGoogleCredentials()
  if (!credentials) return null
  const oauth2Client = new google.auth.OAuth2(credentials.clientId, credentials.clientSecret)
  oauth2Client.setCredentials({ refresh_token: credentials.refreshToken })
  return oauth2Client
}
