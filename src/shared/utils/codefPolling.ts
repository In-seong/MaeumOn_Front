import api from '@shared/api'

const POLL_INTERVAL = 3000
const MAX_POLL_ATTEMPTS = 100

interface PollResult {
  status: string
  result?: Record<string, unknown>
}

export async function codefRequest<T>(
  url: string,
  data: unknown,
  options?: { timeout?: number },
): Promise<{ data: T }> {
  const res = await api.post<T>(url, data, { timeout: options?.timeout ?? 10000 })

  const resData = res.data as Record<string, unknown>
  if (resData.pending && typeof resData.request_id === 'string') {
    const pollResult = await pollCodefResult(resData.request_id)
    return { data: pollResult as T }
  }

  return res
}

async function pollCodefResult(requestId: string): Promise<Record<string, unknown>> {
  for (let i = 0; i < MAX_POLL_ATTEMPTS; i++) {
    await sleep(POLL_INTERVAL)

    const res = await api.get<PollResult>(`/agent/codef/poll/${requestId}`)
    const data = res.data as unknown as PollResult

    if (data.status === 'completed' && data.result) {
      return data.result
    }

    if (data.status === 'not_found') {
      throw new Error('요청 정보를 찾을 수 없습니다.')
    }
  }

  throw new Error('CODEF 요청 시간이 초과되었습니다.')
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms))
}
