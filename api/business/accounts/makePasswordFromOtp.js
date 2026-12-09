import { createHash } from 'crypto'

export const makePasswordFromOtp = otp => createHash('sha256').update(otp, 'utf8').digest('hex')
