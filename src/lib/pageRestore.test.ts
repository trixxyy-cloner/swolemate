import { expect, test, vi } from 'vitest'
import { onPageRestored } from './pageRestore.ts'

function pageshow(persisted: boolean): Event {
  return Object.assign(new Event('pageshow'), { persisted })
}

test('calls back when the page comes back from the back/forward cache', () => {
  const target = new EventTarget()
  const callback = vi.fn()
  onPageRestored(target, callback)
  target.dispatchEvent(pageshow(false))
  expect(callback).not.toHaveBeenCalled()
  target.dispatchEvent(pageshow(true))
  expect(callback).toHaveBeenCalledTimes(1)
})

test('stops listening after cleanup', () => {
  const target = new EventTarget()
  const callback = vi.fn()
  const stop = onPageRestored(target, callback)
  stop()
  target.dispatchEvent(pageshow(true))
  expect(callback).not.toHaveBeenCalled()
})
