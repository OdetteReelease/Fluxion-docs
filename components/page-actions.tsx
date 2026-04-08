'use client'

import type { ComponentType } from 'react'
import { Button, Select } from 'nextra/components'
import { useCopy } from 'nextra/hooks'
import {
  ArrowRightIcon,
  ChatGPTIcon,
  ClaudeIcon,
  CopyIcon,
  LinkArrowIcon
} from 'nextra/icons'

type ActionId = 'copy' | 'chatgpt' | 'claude' | 'cursor'

type PageActionsProps = {
  sourceCode: string
}

type ActionItemProps = {
  icon: ComponentType<{ width?: string; height?: string }>
  title: string
  description: string
  isExternal?: boolean
}

function CursorIcon({ width = '16', height = '16' }: { width?: string; height?: string }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      height={height}
      viewBox="0 0 24 24"
      width={width}
    >
      <path
        d="M12 3.5 14.29 9.71 20.5 12l-6.21 2.29L12 20.5l-2.29-6.21L3.5 12l6.21-2.29L12 3.5Z"
        fill="currentColor"
      />
    </svg>
  )
}

function ActionItem({ icon: Icon, title, description, isExternal }: ActionItemProps) {
  return (
    <div className="fluxion-page-action-item">
      <Icon width="16" height="16" />
      <div className="fluxion-page-action-copy">
        <span className="fluxion-page-action-title">
          {title}
          {isExternal ? <LinkArrowIcon height="1em" /> : null}
        </span>
        <span className="fluxion-page-action-description">{description}</span>
      </div>
    </div>
  )
}

const ACTION_OPTIONS = [
  {
    id: 'copy',
    name: (
      <ActionItem
        icon={CopyIcon}
        title="Copy page"
        description="Copy page as Markdown for LLMs"
      />
    )
  },
  {
    id: 'chatgpt',
    name: (
      <ActionItem
        icon={ChatGPTIcon}
        title="Open in ChatGPT"
        description="Ask questions about this page"
        isExternal
      />
    )
  },
  {
    id: 'claude',
    name: (
      <ActionItem
        icon={ClaudeIcon}
        title="Open in Claude"
        description="Ask questions about this page"
        isExternal
      />
    )
  },
  {
    id: 'cursor',
    name: (
      <ActionItem
        icon={CursorIcon}
        title="Open in Cursor"
        description="Open this page context in Cursor"
        isExternal
      />
    )
  }
]

function getPrompt() {
  return `Read from ${window.location.href} so I can ask questions about this page.`
}

function openAssistant(id: Exclude<ActionId, 'copy'>) {
  const prompt = encodeURIComponent(getPrompt())
  const url =
    id === 'chatgpt'
      ? `https://chatgpt.com/?hints=search&prompt=${prompt}`
      : id === 'claude'
        ? `https://claude.ai/new?q=${prompt}`
        : `https://cursor.com/link/prompt?text=${prompt}`

  window.open(url, '_blank', 'noopener,noreferrer')
}

export function PageActions({ sourceCode }: PageActionsProps) {
  const { copy, isCopied } = useCopy()

  function handleCopy() {
    copy(sourceCode)
  }

  function handleChange(value: string) {
    if (value === 'copy') {
      handleCopy()
      return
    }

    openAssistant(value as Exclude<ActionId, 'copy'>)
  }

  return (
    <div className="fluxion-page-actions-shell">
      <div
        aria-label="Page actions"
        className="fluxion-page-actions"
        role="group"
      >
        <Button
          className={({ hover }) =>
            [
              'fluxion-page-actions-button',
              isCopied ? 'is-copied' : '',
              hover ? 'is-hovered' : ''
            ]
              .filter(Boolean)
              .join(' ')
          }
          onClick={handleCopy}
        >
          <CopyIcon width="16" />
          {isCopied ? 'Copied' : 'Copy page'}
        </Button>
        <Select
          anchor={{ to: 'bottom end', gap: 10 }}
          className="fluxion-page-actions-select"
          onChange={handleChange}
          options={ACTION_OPTIONS}
          selectedOption={<ArrowRightIcon className="fluxion-page-actions-chevron" width="12" />}
          value=""
        />
      </div>
    </div>
  )
}
