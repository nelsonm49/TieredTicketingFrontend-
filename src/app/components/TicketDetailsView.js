
import React, { useState } from 'react';
import { addToCart } from '../../utils/api';

export default function TicketDetailsView({ userId, detail, loading, msg, onBack, refreshCart, refreshTicket }) {
    const [amount, setAmount] = useState(0);
    const [cartMsg, setCartMsg] = useState('');
    const [cartLoading, setCartLoading] = useState(false);

    const handleAddToCart = async () => {
        setCartLoading(true);
        setCartMsg('');
        try {
            await addToCart(userId, detail.ticket_id, amount, detail.event?.name);
            refreshCart();
            refreshTicket();
            setCartMsg('Added to cart!');
        } catch (e) {
            setCartMsg(e.message);
        } finally {
            setCartLoading(false);
        }
    };

    return (
        <div style={{ fontFamily: 'sans-serif', padding: 16 }}>
            <button onClick={onBack}>← Back</button>
            <h1>Ticket: {detail.ticket_id}</h1>
            <div>
                <b>Event:</b> {detail.event?.name} <br />
                <b>Location:</b> {detail.event?.location} <br />
                <b>Date:</b> {detail.event?.time ? new Date(detail.event.time * 1000).toLocaleString() : ''}
            </div>
            {Array.isArray(detail.event?.participants) && detail.event.participants.length > 0 && (
                <div>
                    <b>Participants:</b>
                    <ul>
                        {detail.event.participants.map((p, idx) => (
                            <li key={p.participant_id || idx}>
                                {p.stage_name} ({p.full_name})
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <div>
                <b>Available:</b> {detail.available} / {detail.total}
                {detail.available === 0 && (
                    <span style={{ color: 'red', marginLeft: 8 }}>sold out</span>
                )}
            </div>
            {(!detail.tiers || detail.tiers.length === 0) ? (
                <div>
                    <b>Ticket Price:</b> ${detail.price}
                </div>
            ) : (() => {
                return (
                    <div>
                        {detail.tiers.length > 0 && (
                            <>
                                <b>Current Promotions:</b>
                                <ul style={{ margin: 0, paddingLeft: 20 }}>
                                    {detail.tiers.map((tier) => (
                                        <li key={tier.tier_id}>
                                            Promotional Ticket Price: ${tier.price} — {tier.valid_ticket_amount} Tickets Left. Or until {new Date(tier.expires_at * 1000).toLocaleString()}
                                        </li>
                                    ))}
                                </ul>
                            </>
                        )}
                        <div>
                            <b>Original Price:</b> ${detail.price}
                        </div>
                    </div>
                );
            })()}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 12 }}>
                <input
                    type="number"
                    min={0}
                    max={detail.available}
                    value={amount}
                    onChange={e => setAmount(Math.max(0, Math.min(detail.available, Number(e.target.value))))}
                    style={{ width: 60 }}
                    disabled={cartLoading || loading}
                />
                <button
                    onClick={handleAddToCart}
                    disabled={cartLoading || loading || amount < 1}
                >
                    {cartLoading ? 'Adding...' : 'Reserve in Cart'}
                </button>
            </div>
            {cartMsg && <p>{cartMsg}</p>}
            {loading && <p>Loading…</p>}
            {msg && <p>{msg}</p>}
        </div>
    );
}
