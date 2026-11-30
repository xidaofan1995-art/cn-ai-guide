import { writeFile } from 'node:fs/promises'

const [owner, name] = (process.env.GITHUB_REPOSITORY ?? '').split('/')
const token = process.env.GH_TOKEN
const graphqlUrl = process.env.GITHUB_GRAPHQL_URL ?? 'https://api.github.com/graphql'

if (!owner || !name || !token) {
  throw new Error('The message tree sync requires a repository and GitHub Actions token.')
}

async function query(query, variables) {
  const response = await fetch(graphqlUrl, {
    method: 'POST',
    headers: { Authorization: 'Bearer ' + token, 'Content-Type': 'application/json' },
    signal: AbortSignal.timeout(30_000),
    body: JSON.stringify({ query, variables })
  })
  if (!response.ok) throw new Error('GitHub Discussions returned HTTP ' + response.status + '.')
  const result = await response.json()
  if (result.errors?.length || !result.data) throw new Error('Could not read public discussions.')
  return result.data
}

const allDiscussions = []
let cursor = null
do {
  const { repository } = await query(
    'query ($owner: String!, $name: String!, $cursor: String) { repository(owner: $owner, name: $name) { isPrivate discussions(first: 50, after: $cursor, orderBy: { field: CREATED_AT, direction: DESC }) { pageInfo { hasNextPage endCursor } nodes { id number body bodyText title createdAt author { login } authorAssociation category { slug } } } } }',
    { owner, name, cursor }
  )
  if (repository?.isPrivate !== false || !repository.discussions) throw new Error('Expected public repository discussions.')
  allDiscussions.push(...repository.discussions.nodes)
  cursor = repository.discussions.pageInfo.hasNextPage ? repository.discussions.pageInfo.endCursor : null
} while (cursor)

async function getComments(id, replies = false) {
  const field = replies ? 'replies' : 'comments'
  const type = replies ? 'DiscussionComment' : 'Discussion'
  const entries = []
  let cursor = null
  do {
    const data = await query(
      'query ($id: ID!, $cursor: String) { node(id: $id) { ... on ' + type + ' { ' + field + '(first: 50, after: $cursor) { pageInfo { hasNextPage endCursor } nodes { id bodyText createdAt author { login } authorAssociation ' + (replies ? '' : 'replies { totalCount }') + ' } } } } }',
      { id, cursor }
    )
    const page = data.node?.[field]
    if (!page) throw new Error('Could not read discussion replies.')
    for (const entry of page.nodes.filter(Boolean)) {
      entries.push({ author: entry.author?.login || '已注销用户', owner: entry.authorAssociation === 'OWNER', body: entry.bodyText, createdAt: entry.createdAt,
        replies: !replies && entry.replies?.totalCount ? await getComments(entry.id, true) : [] })
    }
    cursor = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null
  } while (cursor)
  return entries
}

const categories = new Set(['ideas', 'show-and-tell', 'general', 'q-a'])
const segmenter = new Intl.Segmenter('zh-CN', { granularity: 'grapheme' })
const previewLength = 15

function getPreview({ body, bodyText, title }) {
  // Discussion forms put the substantive suggestion between two Markdown headings.
  const formText = body.match(/(?:^|\r?\n)### 你的想法[ \t]*\r?\n([\s\S]*?)(?=\r?\n### 相关页面链接（选填）[ \t]*(?:\r?\n|$)|$)/)?.[1]
  const text = formText === undefined
    ? bodyText
    : formText.replace(/<!--[\s\S]*?-->/g, '')
      .replace(/!?\[([^\]]*)\]\([^)]+\)/g, '$1')
      .replace(/(^|\n)[ \t]*(?:#{1,6}|>|[-*+])\s+/g, '$1')
      .replace(/(\*{1,3}|_{1,3}|\x60)(\S(?:[\s\S]*?\S)?)\1/g, '$2')
  const plainText = text.replace(/\s+/g, ' ').trim() || title

  let preview = ''
  let count = 0
  for (const { segment } of segmenter.segment(plainText)) {
    if (count === previewLength) return preview + '…'
    preview += segment
    count++
  }
  return preview
}

const entries = []
for (const discussion of allDiscussions.filter(d => d && categories.has(d.category?.slug))) {
  entries.push({
    number: discussion.number,
    preview: getPreview(discussion),
    title: discussion.title,
    body: discussion.bodyText,
    author: discussion.author?.login || '已注销用户',
    owner: discussion.authorAssociation === 'OWNER',
    createdAt: discussion.createdAt,
    replies: await getComments(discussion.id)
  })
}
const data = JSON.stringify(entries) + '\n'
await writeFile(new URL('../docs/.vitepress/theme/feedback-discussions.json', import.meta.url), data)
await writeFile(new URL('../docs/public/feedback-discussions.json', import.meta.url), data)
console.log('Synced ' + entries.length + ' public discussions and replies.')
