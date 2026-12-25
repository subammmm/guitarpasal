import Layout from '../components/Layout'

export default function Contact() {
  return (
    <Layout
      title="Contact"
      description="Report a problem with the Guitar Pasal demo shop."
      canonical="https://subammmm.github.io/guitarpasal/contact/"
    >
      <section className="section">
        <div className="container">
          <h1>Contact</h1>
          <p>
            This demo has no message form. To report a problem with the site,{' '}
            <a href="https://github.com/subammmm/guitarpasal/issues">open an issue on GitHub</a>.
          </p>
        </div>
      </section>
    </Layout>
  )
}
