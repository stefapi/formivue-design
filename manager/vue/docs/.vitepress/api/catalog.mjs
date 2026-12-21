import { readFileSync } from 'node:fs'

// The bilingual catalogue is also the source of the page slugs and summaries.
export function packageCatalog(fr) {
  const guide = readFileSync(
    new URL(
      fr ? '../../fr/guide/packages.md' : '../../guide/packages.md',
      import.meta.url,
    ),
    'utf8',
  )
  return new Map(
    Array.from(
      guide.matchAll(/\[`([^`]+)`\]\(\.\/api\/([\w-]+)\.md\)\s*\|\s*([^|]+)/g),
      (m) => [m[1], { slug: m[2], description: m[3].trim() }],
    ),
  )
}
