import { post } from './axios'

export type ChatSupportResultType =
  | 'inventory_list'
  | 'company_list'
  | 'user_list'
  | 'text'
  | 'no_tools_available'

export interface ChatSupportResult {
  type: ChatSupportResultType
  data: unknown
}

export interface ChatSupportApiResponse {
  data: ChatSupportResult | null
  status: number
  msg: string
}

const resultTypes: ChatSupportResultType[] = [
  'inventory_list',
  'company_list',
  'user_list',
  'text',
  'no_tools_available',
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isChatSupportResult(value: unknown): value is ChatSupportResult {
  return (
    isRecord(value) &&
    typeof value.type === 'string' &&
    resultTypes.some((type) => type === value.type) &&
    Object.hasOwn(value, 'data')
  )
}

function isChatSupportApiResponse(
  value: unknown,
): value is ChatSupportApiResponse {
  return (
    isRecord(value) &&
    typeof value.status === 'number' &&
    typeof value.msg === 'string' &&
    (value.data === null || isChatSupportResult(value.data))
  )
}

export async function sendChatSupportMessage(
  prompt: string,
): Promise<ChatSupportResult> {
  const response = await post<unknown, { prompt: string }>(
    '/chat-support/chat-support',
    { prompt },
  )

  if (!isChatSupportApiResponse(response)) {
    throw new Error('Chat support returned an invalid response.')
  }

  if (response.status < 200 || response.status >= 300) {
    throw new Error(response.msg || 'The chat request could not be completed.')
  }

  if (!response.data) {
    throw new Error(response.msg || 'The assistant returned an empty response.')
  }

  return response.data
}
