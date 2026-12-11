// @ts-nocheck
import { QwikAuth$ } from '@auth/qwik'
import type { Provider } from '@auth/auth/providers'
import Keycloak from '@auth/qwik/providers/keycloak'
import logger from 'logger'
import getAuthenticationErrorDetails from 'accountsGetAuthenticationErrorDetails'
import getAuthenticationParameters from 'accountsGetAuthenticationParameters'
import getRefreshTokenTiming from 'accountsGetRefreshTokenTiming'
import refreshAccessToken from 'accountsRefreshAccessToken'
import syncSignedInUser from 'accountsSyncSignedInUser'

export const {
    onRequest,
    useSession,
    useSignIn,
    useSignOut,
} = QwikAuth$(async ({
    env,
    url,
}) => {
    const params = await getAuthenticationParameters(env, url)
    const {
        accountsClient,
        accountsRealm,
        accountsUrl,
        authSecret,
        iamClientSecret,
        siteUrl,
    } = params

    const config = {
        secret: authSecret,
        trustHost: true,
        logger: { error: error => logger.error('Site authentication failed', getAuthenticationErrorDetails(error, params)) },
        pages: { signIn: '/accounts/sign-in' },
        events: {
            async signOut(message) {
                await fetch(`${accountsUrl}/realms/${accountsRealm}/protocol/openid-connect/logout?redirect_uri=${siteUrl}`)
            },
            async signIn(message) {
                await syncSignedInUser(message, { url })
            },
        },
        callbacks: {
            async jwt({ token, account, profile }) {
                const nowTimeStamp = Math.floor(Date.now() / 1000)
                if (account) {
                    token.access_token = account.access_token
                    token.id_token = account.id_token
                    token.expires_at = account.expires_at
                    token.refresh_token = account.refresh_token
                    token.userUuid = profile.sub
                } else {
                    if (token.expires_at && nowTimeStamp > token.expires_at) {
                        const result = await refreshAccessToken(token, env, url).catch(e => {
                            logger.error('Site authentication failed', {
                                host: url.hostname,
                                reason: 'refreshRequestFailed',
                                stage: 'tokenRefresh',
                            })
                            throw e
                        })
                        if (!result.access_token) {
                            logger.error('Site authentication failed', {
                                host: url.hostname,
                                reason: result.refreshError ?? 'refreshTokenResponseMissingAccessToken',
                                refreshTokenTiming: getRefreshTokenTiming(token.refresh_token),
                                stage: 'tokenRefresh',
                                status: result.refreshStatus,
                            })
                            return null
                        }
                        token.access_token = result?.access_token
                        token.id_token = result?.id_token ?? token.id_token
                        token.expires_at = result?.expires_at
                        token.refresh_token = result?.refresh_token
                    }
                }
                return token
            },
            async session({ session, token }) {
                if (!token.access_token) {
                    return null
                }
                session.user.id = token.userUuid
                session.user.accessToken = token.access_token
                session.user.idToken = token.id_token
                return session
            },
        },
        providers: [
            Keycloak({
                clientId: accountsClient,
                clientSecret: iamClientSecret as string,
                issuer: `${accountsUrl}/realms/${accountsRealm}` as string,
            }),
        ] as Provider[],
    }
    return config
})
