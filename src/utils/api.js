const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:80';

export async function getUser(userId) {
  const res = await fetch(`${BASE_URL}/users`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId
    }
  });
  if (!res.ok) throw new Error('Failed to fetch user');
  return res.json();
}

export async function getUserCart(userId) {
  const res = await fetch(`${BASE_URL}/users/fetchCart`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId
    }
  });
  if (!res.ok) throw new Error('Failed to fetch cart');
  return res.json();
}

export async function addToCart(userId, ticketId, amount, event_name) {
  const res = await fetch(`${BASE_URL}/users/addToCart`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId
    },
    body: JSON.stringify({ ticketId, amount, event_name })
  });
  if (!res.ok) throw new Error('Failed to add to cart');
  return res.json();
}

export async function removeFromCart(userId, cart_ticket_id) {
  const res = await fetch(`${BASE_URL}/users/removeFromCart`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId
    },
    body: JSON.stringify({ cart_ticket_id })
  });
  if (!res.ok) throw new Error('Failed to remove from cart');
  return res.json();
}

export async function payCart(userId) {
  const res = await fetch(`${BASE_URL}/users/payCart`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId
    }
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || 'Failed to pay cart');
  }
  return res.json();
}

export async function listTickets() {
  const res = await fetch(`${BASE_URL}/tickets`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch tickets');
  return res.json();
}

export async function getTicket(id) {
  const res = await fetch(`${BASE_URL}/tickets/${id}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Ticket not found');
  return res.json();
}

export async function reserveTicket(id, quantity = 1) {
  const res = await fetch(`${BASE_URL}/tickets/${id}/reserve`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.reason || 'Reserve failed');
  }
  return res.json();
}

export async function releaseTicket(id, quantity = 1) {
  const res = await fetch(`${BASE_URL}/tickets/${id}/release`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ quantity })
  });
  if (!res.ok) throw new Error('Release failed');
  return res.json();
}

export async function clearCart(userId) {
  const res = await fetch(`${BASE_URL}/users/clearCart`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-user-id': userId
    }
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error || 'Failed to clear cart');
  }
  return res.json();
}