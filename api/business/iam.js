import {
    clientError,
    httpDelete,
    httpGet,
    httpPost,
    httpPut,
    serverError,
    warning,
} from 'core'
import getAdminToken from './getAdminToken.js'
import getIamRealm from './getIamRealm.js'

const realmValidationCache = {}

const verifyRealmOnce = async params => {
    const {
        baseUrl,
        realm,
    } = await getIamRealm(params)
    const cacheKey = `${baseUrl}/realms/${realm}`
    if (realmValidationCache[cacheKey]) {
        return
    }
    const url = `${baseUrl}/admin/realms/${realm}`
    const {
        responseJson,
        responseStatus,
    } = await httpGet(url, {
        headers: {
            Authorization: `Bearer ${await getAdminToken(params)}`
        }
    })
    if (responseStatus !== 200) {
        warning(`Keycloak realm lookup failed for ${realm} with HTTP status ${responseStatus}`)
        serverError('coreApiRoleAccessFailed')
    }
    const actualRealm = responseJson?.realm
    if (actualRealm !== realm) {
        warning(`Invalid realm name. Expected ${realm}, got ${actualRealm}`)
        clientError('invalidRealmName')
    }
    realmValidationCache[cacheKey] = true
}

const iamApi = async (method, path, data, options) => {
    const token = await getAdminToken(options)
    await verifyRealmOnce(options)
    const {
        baseUrl,
        realm,
    } = await getIamRealm(options)
    const url = `${baseUrl}/admin/realms/${realm}/${path}`
    const requestOptions = {
        headers: {
            Authorization: `Bearer ${token}`,
            ...options?.headers,
        },
    }
    let res
    switch (method) {
        case 'get':
            res = await httpGet(url, requestOptions)
            break
        case 'post':
            res = await httpPost(url, data, requestOptions)
            break
        case 'put':
            res = await httpPut(url, data, requestOptions)
            break
        case 'delete':
            res = await httpDelete(url, data, requestOptions)
            break
        default:
            throw `Unsupported method: ${method}`
    }
    return res.responseJson
}

export const iamGet = (path, options) => iamApi('get', path, null, options)
export const iamPost = (path, data, options) => iamApi('post', path, data, options)
export const iamPut = (path, data, options) => iamApi('put', path, data, options)
export const iamDelete = (path, data, options) => iamApi('delete', path, data, options)

export { getAdminToken }
