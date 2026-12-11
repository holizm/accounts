export default token => {
    const payload = token?.split('.')[1]
    if (!payload) return

    try {
        const claims = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'))
        const timing = {
            expiresAt: Number.isSafeInteger(claims?.exp)
                ?
                claims.exp
                :
                undefined,
            issuedAt: Number.isSafeInteger(claims?.iat)
                ?
                claims.iat
                :
                undefined,
            notBefore: Number.isSafeInteger(claims?.nbf)
                ?
                claims.nbf
                :
                undefined,
        }
        return timing
    }
    catch {
        return
    }
}
