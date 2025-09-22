import React from 'react';

export default function PurchaseHistoryView({ user, onBack }) {
  const purchases = user?.purchases || [];
  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16 }}>
      <button onClick={onBack}>← Back</button>
      <h2>Purchase History</h2>
      {purchases.length === 0 ? (
        <p>No purchases yet.</p>
      ) : (
        <ul>
          {purchases.map((purchase, i) => (
            <li key={i} style={{ marginBottom: 16 }}>
              <b>Purchase Date:</b> {purchase.created_at ? new Date(Number(purchase.created_at) * 1000).toLocaleString() : 'Unknown'}
              <ul>
                {purchase.cart_tickets?.map((t, j) => (
                  <li key={j}>
                    <b>Event:</b> {t.event_name} — <b>Ticket ID:</b> {t.ticket_id} — <b>Amount:</b> {t.amount} — <b>Price:</b> ${t.tier?.price ?? 0}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
