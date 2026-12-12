import { useEffect, useRef, useState } from 'react'
import {
    Bot,
    LoaderCircle,
    Plus,
    Send,
    UserRound,
} from 'lucide-react'

import { askHRQuestion } from './chatService'
import { useAuth } from '../auth/AuthContext'

const SUGGESTED_QUESTIONS = [
    'How do employees request annual leave?',
    'Who approves leave requests?',
    'What should a new employee do during their first week?',
    'How should employees report unexpected absence?',
]

function MessageBubble({ message }) {
    const isUser = message.role === 'user'

    return (
        <div
            className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'
                }`}
        >
            <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${isUser
                    ? 'bg-blue-600 text-white'
                    : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                    }`}
            >
                {isUser ? (
                    <UserRound size={18} />
                ) : (
                    <Bot size={19} />
                )}
            </div>

            <div
                className={`max-w-[90%] sm:max-w-[80%] ${isUser ? 'text-right' : 'text-left'
                    }`}
            >
                <p className="mb-1 px-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {isUser ? 'You' : 'HR Assistant'}
                </p>

                <div
                    className={`inline-block rounded-2xl px-4 py-3 text-sm leading-7 ${isUser
                        ? 'rounded-tr-sm bg-blue-600 text-white'
                        : 'rounded-tl-sm border border-slate-200 bg-white text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                        }`}
                >
                    <p className="whitespace-pre-wrap text-left">
                        {message.content}
                    </p>
                </div>
            </div>
        </div>
    )
}

export default function HRChatbotPage() {
    const { user } = useAuth()
    const accountId = user?.id ?? user?.user_id ?? user?.email

    const storageKey = accountId
        ? `hrms:hr-assistant:${encodeURIComponent(
            String(accountId).trim().toLowerCase()
        )}`
        : null

    const [messages, setMessages] = useState(() => {
        if (!storageKey) return []

        try {
            const storedMessages = sessionStorage.getItem(storageKey)

            if (!storedMessages) return []

            const parsedMessages = JSON.parse(storedMessages)

            const isValid =
                Array.isArray(parsedMessages) &&
                parsedMessages.every(
                    (message) =>
                        typeof message.id === 'string' &&
                        ['user', 'assistant'].includes(message.role) &&
                        typeof message.content === 'string'
                )

            return isValid ? parsedMessages : []
        } catch {
            return []
        }
    })

    const [question, setQuestion] = useState('')
    const [isSending, setIsSending] = useState(false)
    const [error, setError] = useState('')

    const bottomRef = useRef(null)

    useEffect(() => {
        if (messages.length > 0 || isSending) {
            bottomRef.current?.scrollIntoView({
                behavior: 'smooth',
                block: 'end',
            })
        }
    }, [messages, isSending])

    useEffect(() => {
        if (!storageKey) return

        try {
            if (messages.length === 0) {
                sessionStorage.removeItem(storageKey)
            } else {
                sessionStorage.setItem(
                    storageKey,
                    JSON.stringify(messages)
                )
            }
        } catch {
            // Keep the chatbot usable if browser storage is unavailable.
        }
    }, [messages, storageKey])

    const submitQuestion = async (event) => {
        event.preventDefault()

        const trimmedQuestion = question.trim()

        if (!trimmedQuestion || isSending) return

        const userMessage = {
            id: `${Date.now()}-user`,
            role: 'user',
            content: trimmedQuestion,
        }

        setMessages((previous) => [...previous, userMessage])
        setQuestion('')
        setError('')
        setIsSending(true)

        try {
            const data = await askHRQuestion(trimmedQuestion)

            const assistantMessage = {
                id: `${Date.now()}-assistant`,
                role: 'assistant',
                content: data.answer,
            }

            setMessages((previous) => [
                ...previous,
                assistantMessage,
            ])
        } catch (requestError) {
            const detail = requestError.response?.data?.detail

            let errorMessage =
                'The HR Assistant could not process your question. Please try again.'

            if (typeof detail === 'string') {
                errorMessage = detail
            } else if (Array.isArray(detail)) {
                errorMessage = detail
                    .map((item) => {
                        if (typeof item === 'string') return item

                        const location = Array.isArray(item?.loc)
                            ? item.loc.slice(1).join(' → ')
                            : ''

                        const message = item?.msg || 'Invalid request'

                        return location
                            ? `${location}: ${message}`
                            : message
                    })
                    .join('\n')
            }

            setError(errorMessage)
        } finally {
            setIsSending(false)
        }
    }

    const startNewChat = () => {
        setMessages([])
        setQuestion('')
        setError('')
    }

    const hasConversation = messages.length > 0

    return (
        <div className="hr-assistant-page flex h-full min-h-0 w-full flex-col overflow-hidden border border-slate-200 bg-slate-50 shadow-sm dark:border-slate-700 dark:bg-slate-900">

            {/* Header */}
            <header className="flex shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 py-4 dark:border-slate-700 dark:bg-slate-800 sm:px-6">
                <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                        <Bot size={23} />
                    </div>

                    <div className="min-w-0">
                        <h1 className="text-lg font-semibold text-slate-900 dark:text-white">
                            HR Assistant
                        </h1>

                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Your workplace information assistant
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={startNewChat}
                    disabled={isSending}
                    className="flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                    <Plus size={17} />
                    <span className="hidden sm:inline">New chat</span>
                </button>
            </header>

            {/* Main conversation area */}
            <main
                className={`min-h-0 flex-1 px-4 sm:px-6 ${hasConversation
                    ? 'chat-scrollbar space-y-6 overflow-y-auto py-6'
                    : 'flex items-center justify-center overflow-hidden py-6'
                    }`}
            >
                {/* Initial welcome screen */}
                {!hasConversation && (
                    <div className="mx-auto w-full max-w-2xl text-center">
                        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            <Bot size={34} />
                        </div>

                        <h2 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-white">
                            How can I help you?
                        </h2>

                        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500 dark:text-slate-400">
                            Get helpful answers to your everyday workplace questions.
                        </p>

                        <div className="mt-7 grid gap-3 text-left sm:grid-cols-2">
                            {SUGGESTED_QUESTIONS.map((suggestion) => (
                                <button
                                    key={suggestion}
                                    type="button"
                                    onClick={() => setQuestion(suggestion)}
                                    className="flex min-h-20 items-center rounded-xl border border-slate-200 bg-white p-4 text-sm font-medium text-slate-700 shadow-sm transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-indigo-700 dark:hover:bg-slate-700"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {/* Conversation messages */}
                {messages.map((message) => (
                    <MessageBubble
                        key={message.id}
                        message={message}
                    />
                ))}

                {/* Loading state */}
                {isSending && (
                    <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                            <Bot size={19} />
                        </div>

                        <div>
                            <p className="mb-1 px-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                                HR Assistant
                            </p>

                            <div className="flex items-center gap-2 rounded-2xl rounded-tl-sm border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                                <LoaderCircle
                                    size={17}
                                    className="animate-spin"
                                />
                                Preparing your answer...
                            </div>
                        </div>
                    </div>
                )}

                {/* Error message */}
                {error && (
                    <div
                        role="alert"
                        className="ml-12 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300"
                    >
                        {error}
                    </div>
                )}

                <div ref={bottomRef} />
            </main>

            {/* Message composer */}
            <footer className="shrink-0 border-t border-slate-200 bg-white p-4 dark:border-slate-700 dark:bg-slate-800 sm:p-5">
                <form
                    onSubmit={submitQuestion}
                    className="mx-auto max-w-4xl"
                >
                    <div className="flex items-end gap-3">
                        <textarea
                            value={question}
                            onChange={(event) =>
                                setQuestion(event.target.value)
                            }
                            onKeyDown={(event) => {
                                if (
                                    event.key === 'Enter' &&
                                    !event.shiftKey &&
                                    !event.nativeEvent.isComposing
                                ) {
                                    event.preventDefault()
                                    event.currentTarget.form?.requestSubmit()
                                }
                            }}
                            maxLength={1000}
                            rows={2}
                            disabled={isSending}
                            placeholder="Ask your HR question..."
                            aria-label="HR question"
                            className="max-h-36 min-h-12 flex-1 resize-y rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60 dark:border-slate-600 dark:bg-slate-900 dark:text-white dark:focus:ring-indigo-950"
                        />

                        <button
                            type="submit"
                            disabled={!question.trim() || isSending}
                            aria-label="Send question"
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {isSending ? (
                                <LoaderCircle
                                    size={20}
                                    className="animate-spin"
                                />
                            ) : (
                                <Send size={20} />
                            )}
                        </button>
                    </div>

                    <p className="mt-3 text-center text-xs text-slate-400">
                        For important HR decisions, please contact your HR department.
                    </p>
                </form>
            </footer>
        </div>
    )
}
