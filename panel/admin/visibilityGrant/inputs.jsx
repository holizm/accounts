import { useState } from 'react'
import {
    Check,
    Lookup,
} from 'form'
import { AccountsVisibilityGrantRecordPicker as RecordPicker } from 'accountsCommon'

const descriptionForPeopleWithDisabilities = 'allRecords'

export default () => {
    const [tenantWide, setTenantWide] = useState(false)
    return <>
        <Lookup
            part='accounts'
            property='user'
            required
            type='user'
        />
        <Check
            onChange={
                value => {
                setTenantWide(value)
                return true
            }
            }
            placeholder={descriptionForPeopleWithDisabilities}
            property='tenantWide'
        />
        {
            !tenantWide && <RecordPicker property='item' />
        }
    </>
}
