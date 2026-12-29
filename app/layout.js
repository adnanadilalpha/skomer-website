import {headers} from 'next/headers'
import GoogleTag from './GoogleTag'
import JsonLd from './JsonLd'
import {gtmId, site, siteUrl} from '../lib/env'
import './style.css'

export const viewport = {
  themeColor: '#071834',
  width: 'device-width',
  initialScale: 1
}

export function generateMetadata() {
  const url = siteUrl()
  return {
    metadataBase: new URL(url),
    title: {default: site.title, template: '%s · Skomer'},
    description: site.description,
    applicationName: site.name,
    authors: [{name: site.name, url}],
    creator: site.name,
    publisher: site.name,
    category: 'technology',
    alternates: {canonical: '/'},
    robots: {
      index: true,
      follow: true,
      googleBot: {index: true, follow: true, 'max-image-preview': 'large', 'max-snippet': -1, 'max-video-preview': -1}
    },
    openGraph: {
      type: 'website',
      locale: site.locale,
      url: '/',
      siteName: site.name,
      title: site.title,
      description: site.description,
      images: [{url: '/assets/preview.png', width: 1200, height: 630, alt: 'Skomer browser preview on Mac, iPhone and iPad'}]
    },
    twitter: {
      card: 'summary_large_image',
      title: site.title,
      description: site.description,
      images: ['/assets/preview.png']
    },
    icons: {
      icon: [{url: '/assets/favicon.svg', type: 'image/svg+xml'}],
      apple: [{url: '/assets/sky.png'}]
    }
  }
}

export default async function Layout({children}) {
  const nonce = (await headers()).get('x-nonce') || undefined
  const id = gtmId()
  return <html lang="en"><body>
    <a className="skip" href="#content">Skip to content</a>
    {children}
    <JsonLd nonce={nonce}/>
    {id ? <GoogleTag id={id} nonce={nonce}/> : null}
  </body></html>
}
