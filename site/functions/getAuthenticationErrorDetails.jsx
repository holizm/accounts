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

    if (cause?.provider === 'keycloak' && cause.err?.error === 'invalid_client') {
        details.reason = iamClientSecret
            ?
            'keycloakClientCredentialsRejected'
            :
            'keycloakClientSecretMissing'
        details.stage = 'tokenExchange'
    }

    return details
}
