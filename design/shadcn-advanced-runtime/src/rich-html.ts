import DOMPurify from 'dompurify'

export function allowedLink(value: string) {
  return (
    /^(https?:\/\/|mailto:)/i.test(value) &&
    !/[\s\p{Cc}]/u.test(value) &&
    URL.canParse(value)
  )
}

// Only these elements also have a corresponding StarterKit extension.
export function richContent(value: unknown) {
  if (typeof value !== 'string' || !value || !DOMPurify.isSupported)
    return { html: '', text: '' }
  const fragment = DOMPurify.sanitize(value, {
    ALLOWED_TAGS: [
      'p',
      'br',
      'strong',
      'b',
      'em',
      'i',
      's',
      'strike',
      'u',
      'code',
      'pre',
      'blockquote',
      'ul',
      'ol',
      'li',
      'h2',
      'h3',
      'a',
    ],
    ALLOWED_ATTR: ['href', 'start'],
    ALLOW_DATA_ATTR: false,
    ALLOW_ARIA_ATTR: false,
    RETURN_DOM_FRAGMENT: true,
  })
  for (const node of fragment.querySelectorAll('[href],[start]')) {
    if (node.tagName !== 'A' || !allowedLink(node.getAttribute('href') || ''))
      node.removeAttribute('href')
    if (
      node.tagName !== 'OL' ||
      !/^\d{1,8}$/.test(node.getAttribute('start') || '')
    )
      node.removeAttribute('start')
  }
  const container = document.createElement('div')
  container.append(fragment)
  const text = container.textContent || ''
  return { html: text.trim() ? container.innerHTML : '', text }
}
