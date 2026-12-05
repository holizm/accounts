import test from 'node:test'
import { verifyRecordView as verify } from 'panelTests'

const record = {
    lastSyncDate: '2026-11-04T10:00:00Z',
    username: 'Guest name',
}

test('card presents the saved record fields', async () => {
    await verify(new URL('./card.jsx', import.meta.url), ['Guest name','2026-11-04T10:00:00Z'], record)
})
