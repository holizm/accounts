import assert from 'assert/strict'
import { registerHooks } from 'module'
import {
    mock,
    test,
} from 'node:test'

const hooks = registerHooks({
    resolve: (specifier, context, nextResolve) => {
        if (specifier === 'core' || specifier === 'notifications') {
            const resolution = {
                shortCircuit: true,
                url: `data:text/javascript,export default '${specifier}'`,
            }
            return resolution
        }
        return nextResolve(specifier, context)
    },
})

const secret = 'testSecret'.repeat(4)
const deliver = mock.fn()
const claim = mock.fn(async () => false)
const validation = {
    isPhone: () => validation,
    isSomething: () => validation,
    satisfies: () => validation,
}
validation.and = validation

mock.module('core', {
    exports: {
        claimCache: claim,
        clientError: code => {
            throw new Error(code)
        },
        ensure: () => validation,
        getTenant: () => ({ id: 'example' }),
        providers: {
            host: 'example.test',
            requestHeaders: { 'x-keycloak-otp-secret': secret },
            tenant: 'example',
        },
        settings: { otpDeliverySecrets: { example: secret } },
    },
})
mock.module('notifications', { exports: { sendTextMessage: deliver } })

const { default: sendOtp } = await import('./sendOtp.js')
hooks.deregister()
const request = {
    body: {
        otp: '123456',
        phone: '09123456789',
    },
}

test('returns a resend cooldown error without delivering a second code', async () => {
    await assert.rejects(sendOtp(request), /otpResendTooSoon/)
    assert.equal(claim.mock.calls[0].arguments[0].ttlSeconds, 60)
    assert.equal(deliver.mock.callCount(), 0)
})
