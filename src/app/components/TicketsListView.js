import React from 'react';

export default function TicketsListView({ tickets, loading, msg, openTicket }) {
    return (
        <div style={{ fontFamily: 'sans-serif', padding: 16 }}>
            <h1>Tickets</h1>
            <ul>
                {(tickets || []).map((t) => (
                    <li key={t.ticket_id} style={{ marginBottom: 8 }}>
                        <div>
                            <b>Ticket ID:</b> {t.ticket_id} — <b>Event:</b> {t.event?.name} — <b>Location:</b> {t.event?.location} — <b>Event Date:</b> {t.event?.time ? new Date(t.event.time * 1000).toLocaleString() : ''} — <b>Tickets Available Until:</b> {t.expires_at ? new Date(t.expires_at * 1000).toLocaleString() : ''}
                        </div>
                        <div>
                            <b>Available:</b> {t.available} / {t.total}
                            {t.available === 0 && (
                                <span style={{ color: 'red', marginLeft: 8 }}>sold out</span>
                            )}
                        </div>
                        {(!t.tiers || t.tiers.length === 0) ? (
                            <div>
                                <b>Ticket Price:</b> ${t.price}
                            </div>
                        ) : (() => {
                            return (
                                <div>
                                    {t.tiers.length > 0 && (
                                        <>
                                            <b>Current Promotions:</b>
                                            <ul style={{ margin: 0, paddingLeft: 20 }}>
                                                {t.tiers.map((tier) => (
                                                    <li key={tier.tier_id}>
                                                        Promotional Ticket Price: ${tier.price} — {tier.valid_ticket_amount} Tickets Left. Or until {new Date(tier.expires_at * 1000).toLocaleString()}
                                                    </li>
                                                ))}
                                            </ul>
                                        </>
                                    )}
                                    <div>
                                        <b>Original Price:</b> ${t.price}
                                    </div>
                                </div>
                            );
                        })()}
                        <button style={{ marginLeft: 8 }} onClick={() => openTicket(t.ticket_id)}>View</button>
                    </li>
                ))}
            </ul>
            {loading && <p>Loading…</p>}
            {msg && <p>{msg}</p>}
        </div>
    );
}
