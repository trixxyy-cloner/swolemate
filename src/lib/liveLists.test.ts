import { describe, expect, it, vi } from 'vitest'
import { createLiveLists } from './liveLists.ts'

function source() {
  const stop = vi.fn()
  let send: (items: string[]) => void = () => {}
  let fail: () => void = () => {}
  const listen = vi.fn((onItems: (items: string[]) => void, onError: () => void) => {
    send = onItems
    fail = onError
    return stop
  })
  return { listen, stop, send: (items: string[]) => send(items), fail: () => fail() }
}

describe('live lists', () => {
  it('has the data at once when a screen comes back', () => {
    const lists = createLiveLists()
    const { listen, stop, send } = source()
    const leave = lists.watch('a', listen, () => {})
    expect(lists.read('a')).toEqual({ items: [], loading: true })
    send(['x'])
    leave()
    send(['x', 'y'])
    expect(stop).not.toHaveBeenCalled()
    lists.watch('a', listen, () => {})
    expect(lists.read('a')).toEqual({ items: ['x', 'y'], loading: false })
    expect(listen).toHaveBeenCalledTimes(1)
  })

  it('tells every screen that watches, and none that has left', () => {
    const lists = createLiveLists()
    const { listen, send } = source()
    const [stays, left] = [vi.fn(), vi.fn()]
    lists.watch('a', listen, stays)
    lists.watch('a', listen, left)()
    send(['x'])
    expect(stays).toHaveBeenCalledTimes(1)
    expect(left).not.toHaveBeenCalled()
  })

  it('keeps what it has after an error and listens again at the next visit', () => {
    const lists = createLiveLists()
    const { listen, send, fail } = source()
    lists.watch('a', listen, () => {})
    send(['x'])
    fail()
    expect(lists.read('a')).toEqual({ items: ['x'], loading: false })
    lists.watch('a', listen, () => {})
    expect(listen).toHaveBeenCalledTimes(2)
  })

  it('forgets everything when closed', () => {
    const lists = createLiveLists()
    const { listen, stop, send } = source()
    lists.watch('a', listen, () => {})
    send(['x'])
    lists.closeAll()
    expect(stop).toHaveBeenCalledTimes(1)
    expect(lists.read('a')).toEqual({ items: [], loading: true })
  })
})
