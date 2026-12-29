import {siteUrl} from '../lib/env'

export default function robots() {
  const url = siteUrl()
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/api/']
    },
    sitemap: url + '/sitemap.xml'
  }
}
