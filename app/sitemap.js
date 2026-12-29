import {siteUrl} from '../lib/env'

export default function sitemap() {
  const url = siteUrl()
  return [
    {
      url,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 1
    }
  ]
}
