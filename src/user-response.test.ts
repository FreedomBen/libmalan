import { getUser, whoami } from './users';

const config = { host: 'example.invalid', api_token: 'unused' };

jest.mock('superagent', () => ({
  get: (url: string) => ({
    query() { return this },
    set() {
      const data = url.endsWith('/whoami')
        ? { user_id: '123' }
        : { id: '123', email: 'user@example.invalid' }
      return Promise.resolve({ status: 200, body: { ok: true, code: 200, data } })
    }
  })
}))

describe('user response types', () => {
  it('exposes user attributes under data and body.data', async () => {
    const response = await getUser(config, '123')
    expect(response.status).toBe(200)
    expect(response.body.code).toBe(200)
    expect(response.ok).toBe(true)
    expect(response.data.email).toBe('user@example.invalid')
    expect(response.body.data.email).toBe(response.data.email)
    // @ts-expect-error user attributes are not spread onto the response
    expect(response.email).toBeUndefined()
    // @ts-expect-error misspelled attributes should fail type checking
    expect(response.data.emali).toBeUndefined()
    // @ts-expect-error the original body should have the same type checking
    expect(response.body.data.emali).toBeUndefined()
  })

  it('uses the shorter whoami payload for both access paths', async () => {
    const response = await whoami(config)
    expect(response.data.user_id).toBe('123')
    expect(response.body.data.user_id).toBe(response.data.user_id)
    // @ts-expect-error the short whoami payload has no email
    expect(response.data.email).toBeUndefined()
    // @ts-expect-error user_id is a payload field
    expect(response.user_id).toBeUndefined()
  })
})
