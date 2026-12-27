import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import axios from 'axios'
import {
  sendChatSupportMessage,
  type ChatSupportResult,
} from '../../services/chatSupport'
import './ChatSupport.css'

type ChatMessage = {
  id: number
  role: 'user' | 'assistant'
  text?: string
  response?: ChatSupportResult
  error?: string
  pending?: boolean
}

type DetailField = {
  label: string
  value: unknown
}

const initialMessages: ChatMessage[] = [
  {
    id: 0,
    role: 'assistant',
    response: {
      type: 'text',
      data: "Hi, I'm Laila. Ask about inventory, company details, or a user profile.",
    },
  },
]

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function unwrapResponseData(result: ChatSupportResult): unknown {
  if (isRecord(result.data) && result.data.type === result.type) {
    return result.data.data
  }

  return result.data
}

function getRows(value: unknown): Record<string, unknown>[] | null {
  if (Array.isArray(value)) {
    return value.every(isRecord) ? value.filter(isRecord) : null
  }

  if (isRecord(value)) {
    const rows = value.data ?? value.users
    return Array.isArray(rows) && rows.every(isRecord)
      ? rows.filter(isRecord)
      : null
  }

  return null
}

function getCount(
  value: unknown,
  field: 'total_records' | 'total_companies',
): number | undefined {
  if (isRecord(value) && typeof value[field] === 'number') {
    return value[field]
  }

  return undefined
}

function formatValue(value: unknown): string | null {
  if (typeof value === 'string') {
    return value.trim() ? value : null
  }

  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value)
  }

  return null
}

function DetailFields({ fields }: { fields: DetailField[] }) {
  const visibleFields = fields
    .map((field) => ({ ...field, displayValue: formatValue(field.value) }))
    .filter(
      (field): field is DetailField & { displayValue: string } =>
        field.displayValue !== null,
    )

  if (visibleFields.length === 0) {
    return null
  }

  return (
    <dl className="chat-detail-grid">
      {visibleFields.map((field) => (
        <div className="chat-detail" key={field.label}>
          <dt>{field.label}</dt>
          <dd>{field.displayValue}</dd>
        </div>
      ))}
    </dl>
  )
}

function getResponseText(value: unknown): string {
  if (typeof value === 'string') {
    return value
  }

  if (isRecord(value) && typeof value.data === 'string') {
    return value.data
  }

  return 'The assistant returned an unsupported response.'
}

function ChatResponseView({ result }: { result: ChatSupportResult }) {
  const data = unwrapResponseData(result)

  if (result.type === 'text' || result.type === 'no_tools_available') {
    return <p className="chat-response-text">{getResponseText(data)}</p>
  }

  const rows = getRows(data)

  if (result.type === 'inventory_list') {
    const total = getCount(data, 'total_records')

    if (rows === null) {
      return <p className="chat-response-text">Inventory data had an unexpected format.</p>
    }

    if (rows.length === 0) {
      return <p className="chat-response-text">No matching inventory records were found.</p>
    }

    return (
      <div className="chat-result-group">
        {total !== undefined && (
          <p className="chat-result-count">
            {total > rows.length
              ? `Showing ${rows.length} of ${total} matching items`
              : `${total} matching ${total === 1 ? 'item' : 'items'}`}
          </p>
        )}
        {rows.map((item, index) => (
          <article className="chat-result-card" key={`${item.product_id ?? index}`}>
            <div className="chat-result-card-heading">
              <div>
                <h3>{formatValue(item.product_name) ?? 'Inventory item'}</h3>
                <p>{formatValue(item.product_model) ?? 'Product details'}</p>
              </div>
              <span className="chat-result-badge">Inventory</span>
            </div>
            <DetailFields
              fields={[
                { label: 'Price', value: [item.currency, item.product_price].filter(Boolean).join(' ') },
                { label: 'Quantity', value: item.product_quantity },
                { label: 'Description', value: item.product_description },
                { label: 'Company ID', value: item.company_id },
              ]}
            />
          </article>
        ))}
      </div>
    )
  }

  if (result.type === 'company_list') {
    const total = getCount(data, 'total_companies')

    if (rows === null) {
      return <p className="chat-response-text">Company data had an unexpected format.</p>
    }

    if (rows.length === 0) {
      return <p className="chat-response-text">No matching companies were found.</p>
    }

    return (
      <div className="chat-result-group">
        {total !== undefined && (
          <p className="chat-result-count">
            {total > rows.length
              ? `Showing ${rows.length} of ${total} matching companies`
              : `${total} matching ${total === 1 ? 'company' : 'companies'}`}
          </p>
        )}
        {rows.map((company, index) => (
          <article className="chat-result-card" key={`${company.company_id ?? index}`}>
            <div className="chat-result-card-heading">
              <div>
                <h3>{formatValue(company.company_name) ?? 'Company profile'}</h3>
                <p>{formatValue(company.company_description) ?? 'Company details'}</p>
              </div>
              <span className="chat-result-badge">Company</span>
            </div>
            <DetailFields
              fields={[
                { label: 'Address', value: company.company_address },
                { label: 'Email', value: company.company_email },
                { label: 'Phone', value: company.company_phone },
                { label: 'GST', value: company.company_gst_number },
                { label: 'PAN', value: company.company_pan_number },
                { label: 'Website', value: company.company_website },
                { label: 'Industry', value: company.company_industry },
                { label: 'Status', value: company.company_status },
              ]}
            />
          </article>
        ))}
      </div>
    )
  }

  if (rows === null) {
    return <p className="chat-response-text">User data had an unexpected format.</p>
  }

  if (rows.length === 0) {
    return <p className="chat-response-text">No matching user records were found.</p>
  }

  return (
    <div className="chat-result-group">
      {rows.map((user, index) => (
        <article className="chat-result-card" key={`${user.user_id ?? index}`}>
          <div className="chat-result-card-heading">
            <div>
              <h3>{formatValue(user.user_name) ?? 'User profile'}</h3>
              <p>{formatValue(user.user_role) ?? 'User details'}</p>
            </div>
            <span className="chat-result-badge">User</span>
          </div>
          <DetailFields
            fields={[
              { label: 'Email', value: user.user_email },
              { label: 'Mobile', value: user.mobile_number },
              { label: 'Address', value: user.address },
              { label: 'City', value: user.city },
              { label: 'State', value: user.state },
              { label: 'Pincode', value: user.pincode },
              { label: 'Status', value: user.user_status },
            ]}
          />
        </article>
      ))}
    </div>
  )
}

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const responseData: unknown = error.response?.data
    if (isRecord(responseData)) {
      const message = responseData.detail ?? responseData.msg
      if (typeof message === 'string') {
        return message
      }
    }

    return error.message
  }

  return error instanceof Error
    ? error.message
    : 'Something went wrong while contacting chat support.'
}

function ChatSupport() {
  const [messages, setMessages] = useState(initialMessages)
  const [prompt, setPrompt] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messageId = useRef(1)
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, isLoading])

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const submittedPrompt = prompt.trim()

    if (!submittedPrompt || isLoading) {
      return
    }

    const userMessageId = messageId.current++
    const assistantMessageId = messageId.current++
    setMessages((current) => [
      ...current,
      { id: userMessageId, role: 'user', text: submittedPrompt },
      { id: assistantMessageId, role: 'assistant', pending: true },
    ])
    setPrompt('')
    setIsLoading(true)

    try {
      const response = await sendChatSupportMessage(submittedPrompt)
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantMessageId
            ? { id: assistantMessageId, role: 'assistant', response }
            : message,
        ),
      )
    } catch (error) {
      setMessages((current) =>
        current.map((message) =>
          message.id === assistantMessageId
            ? { id: assistantMessageId, role: 'assistant', error: getErrorMessage(error) }
            : message,
        ),
      )
    } finally {
      setIsLoading(false)
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === 'Enter' &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault()
      event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <main className="chat-support-page">
      <header className="chat-support-header">
        <p>SUPPORT</p>
        <h1>Laila</h1>
        <span>Your assistant for inventory, companies, and user profiles.</span>
      </header>

      <section className="chat-support-panel" aria-label="Chat with Laila">
        <div
          className="chat-conversation-area"
          role="log"
          aria-live="polite"
          aria-relevant="additions text"
        >
          {messages.map((message) => (
            <div
              className={`chat-message chat-message-${message.role}`}
              key={message.id}
            >
              <div className="chat-message-avatar" aria-hidden="true">
                {message.role === 'user' ? 'Y' : 'L'}
              </div>
              <div
                className={`chat-message-bubble${message.error ? ' chat-message-error' : ''}`}
              >
                {message.text && <p className="chat-user-text">{message.text}</p>}
                {message.response && <ChatResponseView result={message.response} />}
                {message.error && <p role="alert">{message.error}</p>}
                {message.pending && (
                  <p className="chat-pending" role="status">
                    <span className="chat-loading-indicator" aria-hidden="true" />
                    Checking your request...
                  </p>
                )}
              </div>
            </div>
          ))}
          <div ref={bottomRef} />
        </div>

        <form className="chat-composer" onSubmit={handleSubmit}>
          <label className="chat-composer-label" htmlFor="chat-prompt">
            Your message
          </label>
          <div className="chat-composer-controls">
            <textarea
              id="chat-prompt"
              rows={2}
              value={prompt}
              onChange={(event) => setPrompt(event.target.value)}
              onKeyDown={handleKeyDown}
              aria-label="Message"
              placeholder="Ask a question..."
              disabled={isLoading}
            />
            <button type="submit" disabled={!prompt.trim() || isLoading}>
              {isLoading ? 'Sending...' : 'Send'}
            </button>
          </div>
          <p className="chat-composer-hint">Enter to send · Shift + Enter for a new line</p>
        </form>
      </section>
    </main>
  )
}

export default ChatSupport
