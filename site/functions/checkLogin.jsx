export default event => {
    const session = event.sharedMap.get('session')
    if (!session || new Date(session.expires) < new Date()) {
        const redirectTo = encodeURIComponent(event.url.pathname)
        throw event.redirect(302, `/accounts/sign-in?redirectTo=${redirectTo}`)
    }
}
