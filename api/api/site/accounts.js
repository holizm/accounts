import {
    deliverOtp,
    sendOtp,
    signIn,
} from 'accountsBusiness'

export default {
    deliverOtpOnPost: deliverOtp,
    sendOtpOnPost: sendOtp,
    signInOnPost: signIn,
}
