import {
    Boolean,
    Lookup,
} from 'list'

export default <>
    <Lookup
        part='accounts'
        property='user'
        type='user'
    />
    <Boolean
        placeholder='allRecords'
        property='tenantWide'
    />
</>
