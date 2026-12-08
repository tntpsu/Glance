import { afterEach, expect, it, vi } from 'vitest'
import { fetchViaWorker, isAllowedReader, READER_UNREACHABLE } from '../src/worker-fetch'

const origin = 'https://glance-reader.tullaipsu.workers.dev'
afterEach(() => vi.unstubAllGlobals())

it('only accepts the exact packaged reader HTTPS origin', async () => {
  const fetch = vi.fn()
  vi.stubGlobal('fetch', fetch)
  expect(isAllowedReader(origin + '/')).toBe(true)
  for (const url of ['http:' + origin.slice(6), origin + '/other', origin + '.example.org', 'https://r.jina.ai']) {
    expect(await fetchViaWorker(url, 'private', 'https://example.org')).toMatchObject({ ok: false })
  }
  expect(fetch).not.toHaveBeenCalled()
})

it('replaces network errors with a safe on-glasses message', async () => {
  const fetch = vi.fn().mockRejectedValue(new Error('private'))
  vi.stubGlobal('fetch', fetch)
  expect(await fetchViaWorker(origin, 'private', 'https://example.org')).toEqual({
    ok: false, error: READER_UNREACHABLE, workerStatus: -1,
  })
  expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/^https:\/\/glance-reader/), expect.objectContaining({ redirect: 'error' }))
})
