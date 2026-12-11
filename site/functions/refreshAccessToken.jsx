import getAuthenticationParameters from 'accountsGetAuthenticationParameters'

export default async (token, env, url) => {
    const {
        accountsClient,
        accountsRealm,
        accountsUrl,
        iamClientSecret,
    } = await getAuthenticationParameters(env, url)
    const tokenUrl = `${accountsUrl}/realms/${accountsRealm}/protocol/openid-connect/token`

    const resp = await fetch(tokenUrl, {
        body: new URLSearchParams({
            client_id: accountsClient,
            client_secret: iamClientSecret,
            grant_type: 'refresh_token',
            refresh_token: token.refresh_token,
        }),
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        method: 'POST',
    })
    const refreshToken = await resp.json()
    const refreshError = ['invalid_client', 'invalid_grant', 'unauthorized_client'].find(code => code === refreshToken.error)
    const refreshedToken = {
        access_token: refreshToken.access_token,
        expires_at: Math.floor(Date.now() / 1000) + refreshToken.expires_in,
        id_token: refreshToken.id_token,
        refresh_token: refreshToken.refresh_token,
        refreshError,
        refreshStatus: resp.status,
    }
    return refreshedToken
}
