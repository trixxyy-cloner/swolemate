import { beforeEach, describe, expect, it } from 'vitest'
import { createBackStack } from './backStack.ts'

/** A browser history where go() answers later, as in a real browser. */
function setup(initial: unknown[] = [null]) {
  const entries = [...initial]
  let at = entries.length - 1
  const tasks: (() => void)[] = []
  const history = {
    get state() {
      return entries[at]
    },
    pushState(state: unknown) {
      entries.splice(++at, Infinity, state)
    },
    go(delta = 0) {
      tasks.push(() => {
        at += delta
        stack.handlePopState(entries[at])
      })
    },
  }
  const stack = createBackStack(history, (sync) => tasks.push(sync))
  const settle = () => {
    while (tasks.length > 0) tasks.shift()!()
  }
  const closed: string[] = []
  const open = (name: string) => {
    const remove = stack.open({
      close: () => {
        closed.push(name)
        remove()
      },
    })
    return remove
  }
  const back = () => {
    history.go(-1)
    settle()
  }
  return { open, back, settle, dropLeftovers: stack.dropLeftovers, closed, position: () => at }
}

describe('back stack', () => {
  let s: ReturnType<typeof setup>
  beforeEach(() => {
    s = setup()
  })

  it('closes the top layer first, one per Back', () => {
    s.open('screen')
    s.settle()
    s.open('panel')
    s.settle()
    expect(s.position()).toBe(2)
    s.back()
    expect(s.closed).toEqual(['panel'])
    s.back()
    expect(s.closed).toEqual(['panel', 'screen'])
    expect(s.position()).toBe(0)
  })

  it('takes the entries away when layers are closed in the app', () => {
    const screen = s.open('screen')
    const panel = s.open('panel')
    s.settle()
    panel()
    screen()
    s.settle()
    expect(s.position()).toBe(0)
    expect(s.closed).toEqual([])
  })

  it('leaves the history alone when one layer replaces another', () => {
    const picker = s.open('picker')
    s.settle()
    picker()
    s.open('scanner')
    s.settle()
    expect(s.position()).toBe(1)
    s.back()
    expect(s.closed).toEqual(['scanner'])
  })

  it('handles a layer opened while the history is still going back', () => {
    const first = s.open('first')
    s.settle()
    first()
    // The sync runs and asks to go back; the next layer opens before the browser has answered.
    s.open('second')
    s.settle()
    s.back()
    expect(s.closed).toEqual(['second'])
    expect(s.position()).toBe(0)
  })

  it('drops entries left from before a reload', () => {
    s = setup([null, { depth: 1 }, { depth: 2 }])
    s.dropLeftovers()
    s.settle()
    expect(s.position()).toBe(0)
  })

  it('lets a restored layer take over its entry after a reload', () => {
    s = setup([null, { depth: 1 }, { depth: 2 }])
    s.open('tab')
    s.dropLeftovers()
    s.settle()
    expect(s.position()).toBe(1)
    s.back()
    expect(s.closed).toEqual(['tab'])
    expect(s.position()).toBe(0)
  })
})
