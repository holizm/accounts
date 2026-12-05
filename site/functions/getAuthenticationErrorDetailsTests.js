import assert from 'assert/strict'
import test from 'node:test'
import provideEnvironment from '../testing/authenticationEnvironment.js'

const getDetails = async context => {
    provideEnvironment(context)
    const { default: getAuthenticationErrorDetails } = await import('./getAuthenticationErrorDetails.jsx')
    return getAuthenticationErrorDetails
}

const params = {
    accountsClient: 'site',
    accountsRealm: 'arihoosh',
    host: 'arihoosh.ir',
}
const error = {
    cause: {
        err: {
            error: 'invalid_client',
            error_description: 'sensitive-provider-response',
        },
        provider: 'keycloak',
    },
    type: 'CallbackRouteError',
}

test('identifies a missing client secret at token exchange', async context => {
    const getAuthenticationErrorDetails = await getDetails(context)
    assert.deepEqual(getAuthenticationErrorDetails(error, params), {
        client: 'site',
        errorType: 'CallbackRouteError',
        host: 'arihoosh.ir',
        provider: 'keycloak',
        realm: 'arihoosh',
        reason: 'keycloakClientSecretMissing',
        stage: 'tokenExchange',
    })
})

test('identifies rejected credentials without including secrets or provider details', async context => {
    const getAuthenticationErrorDetails = await getDetails(context)
    const details = getAuthenticationErrorDetails(error, {
        ...params,
        iamClientSecret: 'sensitive-client-secret',
    })
    assert.equal(details.reason, 'keycloakClientCredentialsRejected')
    assert.doesNotMatch(JSON.stringify(details), /sensitive/)
})

test('keeps unrelated auth errors identifiable', async context => {
    const getAuthenticationErrorDetails = await getDetails(context)
    const details = getAuthenticationErrorDetails({ name: 'OtherError' }, params)
    assert.equal(details.errorType, 'OtherError')
    assert.equal(details.reason, undefined)
})

test('recognizes the unauthorized-client response used by Keycloak', async context => {
    const getAuthenticationErrorDetails = await getDetails(context)
    const unauthorized = {
        cause: {
            err: {
                error: 'unauthorized_client',
                error_description: 'Invalid client or Invalid client credentials',
            },
            provider: 'keycloak',
        },
        type: 'CallbackRouteError',
    }

    assert.equal(getAuthenticationErrorDetails(unauthorized, params).reason, 'keycloakClientSecretMissing')
    const withSecret = {
        ...params,
        iamClientSecret: 'sensitive-client-secret',
    }
    assert.equal(getAuthenticationErrorDetails(unauthorized, withSecret).reason, 'keycloakClientCredentialsRejected')
    unauthorized.cause.err.error_description = 'The client cannot use this grant'
    assert.equal(getAuthenticationErrorDetails(unauthorized, withSecret).reason, undefined)
})
