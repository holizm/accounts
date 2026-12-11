export default (error, {
    accountsClient,
    accountsRealm,
    host,
    iamClientSecret,
}) => {
    const cause = error.cause
    const details = {
        client: accountsClient,
        errorType: error.type || error.name,
        host,
        provider: cause?.provider,
        realm: accountsRealm,
    }

    if (details.errorType === 'JWTSessionError') {
        const sessionError = cause?.err
        if (sessionError?.code === 'ERR_JWE_DECRYPTION_FAILED' || sessionError?.message === 'no matching decryption secret') {
            details.reason = 'sessionDecryptionFailed'
            details.stage = 'sessionDecode'
        }
        else if (sessionError?.code === 'ERR_JWE_INVALID' || sessionError?.code === 'ERR_JWT_INVALID') {
            details.reason = 'invalidSessionToken'
            details.stage = 'sessionDecode'
        }
        else if (sessionError?.code === 'ERR_JWT_EXPIRED') {
            details.reason = 'sessionTokenExpired'
            details.stage = 'sessionDecode'
        }
    }

    const errorCode = cause?.err?.error
    const invalidCredentials = errorCode === 'invalid_client' || (
        errorCode === 'unauthorized_client' && (
            !iamClientSecret || cause.err.error_description === 'Invalid client or Invalid client credentials'
        )
    )

    if (cause?.provider === 'keycloak' && invalidCredentials) {
        details.reason = iamClientSecret
            ?
            'keycloakClientCredentialsRejected'
            :
            'keycloakClientSecretMissing'
        details.stage = 'tokenExchange'
    }

    return details
}
