import { bookForGroup, mockConfig, resetMockData } from './mockApi'

test('group booking is rejected when an attendee is already busy', async () => {
  mockConfig.random = () => 0.99 // no random failures
  mockConfig.minDelay = 0
  mockConfig.maxDelay = 0
  resetMockData([{ id: 'b1', roomId: 'r1', date: '2026-12-21', title: 'Busy', start: 600, end: 660, attendees: ['ana@example.com'] }])
  await expect(bookForGroup({ title: 'G', date: '2026-12-21', start: 630, end: 690, attendees: ['ana@example.com', 'ben@example.com'] }))
    .rejects.toThrow('ana@example.com is already booked')
  await expect(bookForGroup({ title: 'G', date: '2026-12-21', start: 660, end: 690, attendees: ['ana@example.com'] }))
    .resolves.toMatchObject({ start: 660 })
})
