import Head from 'next/head'
import Header from './Header'
import Footer from './Footer'

export default function Layout({ children, title, description, canonical }) {
  const pageTitle = title ? `${title} - Guitar Pasal` : 'Guitar Pasal – LED Guitar Picks from Nepal'
  const pageDescription = description || 'Discover high-quality LED guitar picks in white, purple, and green. A demo shop.'
  
  return (
    <>
      <Head>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDescription} />
        {canonical && <link rel="canonical" href={canonical} />}
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>
      
      <div className="site-wrapper">
        <Header />
        <main id="main" className="site-main">
          <p className="demo-note">Demo shop: nothing here is for sale, no payment is taken and nothing is shipped.</p>
          {children}
        </main>
        <Footer />
      </div>
    </>
  )
}