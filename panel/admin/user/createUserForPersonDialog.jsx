import {
    DialogForm,
    Text,
} from 'form'
import { ContactsPersonField } from 'contacts'

const descriptionForPeopleWithDisabilities = 'userName'

export default () => {

    const inputs = <>
        <ContactsPersonField property='person' />
        <Text
            placeholder={descriptionForPeopleWithDisabilities}
            username
        />
    </>

    return <DialogForm
        inputs={inputs}
        submitTo='/accounts/user/createForPerson'
        title='createUserForPerson'
    />
}
