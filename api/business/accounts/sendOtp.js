import {
    createHash,
    timingSafeEqual,
} from 'crypto'
import {
    claimCache,
    clientError,
    ensure,
    providers,
    settings,
} from 'core'
import { sendTextMessage } from 'notifications'
import getOtpScope from './getOtpScope.js'

export default async ({ body }) => {
    const secret = settings.otpDeliverySecrets?.[providers.tenant]
    const suppliedSecret = providers.requestHeaders?.['x-keycloak-otp-secret']
    if (typeof secret !== 'string' || secret.length < 32 || typeof suppliedSecret !== 'string') {
        clientError('invalidRequest')
    }
    const expectedHash = createHash('sha256').update(secret).digest()
    const suppliedHash = createHash('sha256').update(suppliedSecret).digest()
    if (!timingSafeEqual(expectedHash, suppliedHash)) clientError('invalidRequest')

    const phone = typeof body?.phone === 'string' ? body.phone.trim() : body?.phone
    const otp = body?.otp
    ensure(phone).isSomething('phoneIsEmpty').and.isPhone('invalidRequest')
    ensure(otp).satisfies(value => typeof value === 'string' && /^[0-9]{4,8}$/.test(value), 'invalidRequest')

    const scope = getOtpScope({
        host: providers.host,
        phone,
    })
    const claimed = await claimCache({
        ...scope,
        data: true,
        ttlSeconds: 60,
        type: 'otpCooldown',
    })
    if (!claimed) clientError('otpResendTooSoon')

    if (!settings.isDeveloping) {
        await sendTextMessage({
            host: providers.host,
            notificationKey: 'sendOtp',
            phone,
            tokens: { otp },
        })
    }
    const result = { sent: true }
    return result
}
