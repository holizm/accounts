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
