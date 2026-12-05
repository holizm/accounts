import test from 'node:test'
import { verifyRecordView as verify } from 'panelTests'

const record = {
    title: 'Selected hotel',
    userName: 'Staff member',
}

test('card presents the saved record fields', async () => {
    await verify(new URL('./card.jsx', import.meta.url), ['Staff member','Selected hotel'], record)
})
