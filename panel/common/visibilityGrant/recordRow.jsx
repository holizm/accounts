import getRecordTitle from './getRecordTitle'
export default item => <>
    <td>
        {
            getRecordTitle(item)
        }
    </td>
</>
