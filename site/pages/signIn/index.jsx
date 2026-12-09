import {
    component$,
    useVisibleTask$,
} from '@builder.io/qwik'
import { useLocation } from '@builder.io/qwik-city'
import accountsUseSignIn from 'accountsUseSignIn'

export default component$(() => {
    const { url } = useLocation()
    const signIn = accountsUseSignIn()

    useVisibleTask$(async () => {
        const redirectTo = url.searchParams.get('redirectTo') || '/dashboard'
        await signIn.submit({
            options: { redirectTo },
            providerId: 'keycloak',
        })
    })

    return <div class='autoSignIn'>
        <div class='progress' />
    </div>
})
