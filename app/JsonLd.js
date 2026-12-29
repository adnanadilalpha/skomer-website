import {faqs} from './content'
import {site, siteUrl} from '../lib/env'

export default function JsonLd({nonce}) {
  const url = siteUrl()
  const data = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': url + '/#organization',
        name: site.name,
        url,
        logo: url + '/assets/sky.png',
        description: site.description
      },
      {
        '@type': 'WebSite',
        '@id': url + '/#website',
        url,
        name: site.name,
        description: site.description,
        publisher: {'@id': url + '/#organization'},
        inLanguage: 'en'
      },
      {
        '@type': 'SoftwareApplication',
        '@id': url + '/#app',
        name: 'Skomer Browser',
        applicationCategory: 'BrowserApplication',
        operatingSystem: 'macOS, iOS, iPadOS',
        description: site.description,
        url,
        image: url + '/assets/preview.png',
        offers: {'@type': 'Offer', price: '0', priceCurrency: 'USD', availability: 'https://schema.org/PreOrder'},
        publisher: {'@id': url + '/#organization'}
      },
      {
        '@type': 'FAQPage',
        '@id': url + '/#faq',
        mainEntity: faqs.map(([question, answer]) => ({
          '@type': 'Question',
          name: question,
          acceptedAnswer: {'@type': 'Answer', text: answer}
        }))
      }
    ]
  }
  const json = JSON.stringify(data).replace(/</g, '\\u003c')
  return <script type="application/ld+json" nonce={nonce} dangerouslySetInnerHTML={{__html: json}}/>
}
