import React, { useState } from 'react';
import { removeFromCart, payCart, clearCart } from '../../utils/api';

export default function CartView({ userId, userCart, loading, msg, onBack, refreshCart }) {
  const [paying, setPaying] = useState(false);
  const [payMsg, setPayMsg] = useState('');
  const [clearing, setClearing] = useState(false);

  const cart_tickets = userCart?.cart_tickets || [];

  const handleRemove = async (cart_ticket_id) => {
    setPayMsg('');
    try {
      console.log('Removing from cart:', cart_ticket_id);
      console.log('Type of cart_ticket_id:', typeof cart_ticket_id);
      await removeFromCart(userId, cart_ticket_id);
      refreshCart();
    } catch (e) {
      alert(e.message);
    }
  };

  const handleClearCart = async () => {
    setClearing(true);
    setPayMsg('');
    try {
      await clearCart(userId);
      refreshCart();
      setPayMsg('Cart cleared.');
    } catch (e) {
      setPayMsg(e.message);
    } finally {
      setClearing(false);
    }
  };

  // Calculate total price
  const getTicketPrice = (cart_ticket) => {
    // Use tier price if present, else fallback
    return cart_ticket.tier?.price ?? cart_ticket.price ?? 0;
  };
  const totalPrice = cart_tickets && cart_tickets.length > 0 ? cart_tickets.reduce((sum, t) => sum + getTicketPrice(t) * t.amount, 0) : 0;

  // Pay handler (pretend endpoint)
  const handlePay = async () => {
    setPaying(true);
    setPayMsg('');
    try {
      await payCart(userId);
      refreshCart();
      setPayMsg('Payment successful!');
      onBack(); // Go back to tickets list after successful payment
    } catch (e) {
      console.log('Error paying cart:', e);
      if (e.message === 'Insufficient wallet balance') {
        refreshCart();
        setPayMsg('Insufficient funds. Your Cart was cleared.');
      } else {
        setPayMsg(e.message);
      }
    } finally {
      setPaying(false);
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, position: 'relative', minHeight: 300 }}>
      <button onClick={() => { setPayMsg(''); onBack(); }}>← Back</button>
      <h1>Your Cart</h1>
      {loading && <p>Loading…</p>}
      {msg && <p>{msg}</p>}
      <ul>
        {cart_tickets && cart_tickets.length > 0 ? (
          cart_tickets.map((cart_ticket) => (
            <li key={cart_ticket.cart_ticket_id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <b>Event:</b> {cart_ticket.event_name} — <b>Ticket ID:</b> {cart_ticket.ticket_id} — <b>Amount:</b> {cart_ticket.amount} — Price Per Ticket: ${getTicketPrice(cart_ticket)}
              <button
                style={{ marginLeft: 8, color: 'red', fontWeight: 'bold', border: 'none', background: 'transparent', cursor: 'pointer' }}
                title="Remove from cart"
                onClick={() => handleRemove(cart_ticket.cart_ticket_id)}
                aria-label="Remove"
              >
                ✕
              </button>
            </li>
          ))
        ) : (
          <li>No items in cart.</li>
        )}
      </ul>
      {cart_tickets && cart_tickets.length > 0 && (
        <div style={{ position: 'absolute', bottom: 16, left: 0, width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <div style={{ fontWeight: 'bold', fontSize: 18, marginBottom: 8 }}>
            Total: ${totalPrice}
          </div>
          <button
            style={{ padding: '10px 32px', fontWeight: 'bold', fontSize: 16, background: '#0070f3', color: 'white', border: 'none', borderRadius: 4, cursor: paying ? 'not-allowed' : 'pointer', opacity: paying ? 0.7 : 1 }}
            onClick={handlePay}
            disabled={paying || clearing}
          >
            {paying ? 'Paying...' : 'Pay'}
          </button>
          <button
            style={{ padding: '10px 32px', fontWeight: 'bold', fontSize: 16, background: '#b00', color: 'white', border: 'none', borderRadius: 4, cursor: clearing ? 'not-allowed' : 'pointer', opacity: clearing ? 0.7 : 1, marginTop: 8 }}
            onClick={handleClearCart}
            disabled={clearing || paying}
          >
            {clearing ? 'Clearing...' : 'Clear Cart'}
          </button>
          <div style={{ marginTop: 4, color: '#b00', fontSize: 13 }}>
            If insufficient funds, cart will be cleared
          </div>
        </div>
      )}
      {payMsg && (
        <div style={{ marginTop: 8, color: payMsg.includes('success') ? 'green' : 'red', textAlign: 'center' }}>{payMsg}</div>
      )}
    </div>
  );
}
