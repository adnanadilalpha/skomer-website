export const metadata = {
  title: 'Page not found',
  robots: {index: false, follow: false}
}

export default function NotFound() {
  return <main className="missing" id="content">
    <img src="/assets/on-light.svg" alt="Skomer"/>
    <h1>This page is not here.</h1>
    <p>The Skomer beta list is on the home page.</p>
    <a href="/">Back to Skomer</a>
  </main>
}
