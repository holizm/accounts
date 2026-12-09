export const onGet = ({
    redirect,
    url,
}) => {
    throw redirect(302, `/accounts/sign-in/auto${url.search}`)
}
