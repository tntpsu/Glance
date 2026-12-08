// Worker adapter — routes article-body extraction through a personal
// Cloudflare Worker that the user has deployed (see worker-template/).
// Designed for auth-walled sites (Rivals, NYT-with-account, paid forums)
// that r.jina.ai can't reach because the Worker can carry the user's
// session cookies.
//
// Source schema:
//   url: the homepage URL of the auth-walled site (used for extraction
//        of the article LIST — Glance still uses jina for that, since
//        the homepage rarely needs auth).
//   adapter: 'worker'
//   adapterConfig: {
//     workerUrl: 'https://glance-reader.<sub>.workers.dev',
//     bearerToken: '<SHARED_SECRET>',
//   }
//
// fetchHomepage delegates to jina (homepage usually accessible without auth).
// fetchArticleBody hits the user's Worker with cookies for full body.

import { extractArticles } from '../extract'
import { classifyBody, fetchViaJina } from '../jina'
import type { Adapter, ArticleBody } from './index'
import type { Article, Source } from '../types'
import { fetchViaWorker, READER_UNREACHABLE } from '../worker-fetch'

function workerConfig(source: Source): { workerUrl: string; bearerToken: string } | null {
  const cfg = source.adapterConfig as { workerUrl?: string; bearerToken?: string } | undefined
  if (!cfg?.workerUrl || !cfg.bearerToken) return null
  return { workerUrl: cfg.workerUrl.replace(/\/$/, ''), bearerToken: cfg.bearerToken }
}

export const workerAdapter: Adapter = {
  async fetchHomepage(source: Source): Promise<Article[]> {
    // Homepage usually doesn't need auth — try jina first. If it returns
    // empty / paywall, the user can re-add the source pointing at a
    // member-area URL and we'll route through the Worker for that too,
    // but most sites have public homepages even when articles are walled.
    const result = await fetchViaJina(source.url)
    return extractArticles(result.markdown, source.url)
  },
  async fetchArticleBody(source: Source, article: Article): Promise<ArticleBody> {
    const cfg = workerConfig(source)
    if (!cfg) {
      return {
        title: article.title,
        body: 'Worker source missing workerUrl or bearerToken. Re-add this source from the phone settings.',
        classification: 'too-short',
      }
    }
    const result = await fetchViaWorker(cfg.workerUrl, cfg.bearerToken, article.url)
    if (!result.ok || !result.body) {
      return {
        title: article.title,
        body: result.workerStatus === 401 || result.workerStatus === 403
          ? 'Reader refused access. Check your Worker token.'
          : READER_UNREACHABLE,
        classification: 'bot-wall',
      }
    }
    const classification = classifyBody(result.body)
    if (!classification.ok) return {
      title: result.title || article.title,
      body: 'Reader could not extract this article.',
      classification: classification.reason,
    }
    return { title: result.title || article.title, body: result.body }
  },
  homepageUrlForDisplay(source: Source): string {
    return source.url
  },
}
