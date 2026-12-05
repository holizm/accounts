import {
    Boolean,
    Lookup,
} from 'list'

const descriptionForPeopleWithDisabilities = 'allRecords'

export default <>
    <Lookup
        part='accounts'
        property='user'
        type='user'
    />
    <Boolean
        placeholder={descriptionForPeopleWithDisabilities}
        property='tenantWide'
    />
</>
