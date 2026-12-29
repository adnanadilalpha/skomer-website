import {site} from '../lib/env'

export default function manifest() {
  return {
    name: 'Skomer Browser',
    short_name: site.name,
    description: site.description,
    start_url: '/',
    display: 'browser',
    background_color: '#071834',
    theme_color: '#071834',
    lang: 'en',
    icons: [
      {src: '/assets/favicon.svg', sizes: 'any', type: 'image/svg+xml'},
      {src: '/assets/sky.png', sizes: '1024x1024', type: 'image/png'}
    ]
  }
}
