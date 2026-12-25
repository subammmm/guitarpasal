import { useState } from 'react'
import Link from 'next/link'
import Layout from '../components/Layout'
import { useCart } from '../context/CartContext'

// A demo checkout: it shows the order and stops. No details are asked for and no payment is taken.
export default function Checkout() {
  const { items, cartTotal, clearCart } = useCart()
  const [finished, setFinished] = useState(false)

  const shippingCost = cartTotal >= 1000 ? 0 : 100

  return (
    <Layout
      title="Checkout"
      description="Demo checkout of the Guitar Pasal shop"
      canonical="https://subammmm.github.io/guitarpasal/checkout/"
    >
      <section className="section checkout-page">
        <div className="container">
          <h1>Checkout</h1>

          {finished ? (
            <>
              <p>That is the end of the demo. No order was placed and no payment was taken.</p>
              <Link href="/shop" className="btn btn-primary">Back to the shop</Link>
            </>
          ) : items.length === 0 ? (
            <>
              <p>Your cart is empty.</p>
              <Link href="/shop" className="btn btn-primary">Go to the shop</Link>
            </>
          ) : (
            <div className="summary-card">
              <h2>Order summary</h2>
              <div className="order-items">
                {items.map((item) => (
                  <div key={item.id} className="order-item">
                    <div className="item-info">
                      <h4>{item.name}</h4>
                      <p>Qty: {item.quantity}</p>
                    </div>
                    <div className="item-price">₨{item.price * item.quantity}</div>
                  </div>
                ))}
              </div>
              <div className="summary-divider"></div>
              <div className="summary-row"><span>Subtotal</span><span>₨{cartTotal}</span></div>
              <div className="summary-row"><span>Shipping</span><span>{shippingCost === 0 ? 'Free' : `₨${shippingCost}`}</span></div>
              <div className="summary-divider"></div>
              <div className="summary-row total-row"><span>Total</span><span>₨{cartTotal + shippingCost}</span></div>
              <button type="button" className="btn btn-primary btn-block" onClick={() => { clearCart(); setFinished(true) }}>
                Finish demo
              </button>
            </div>
          )}
        </div>
      </section>
    </Layout>
  )
}
