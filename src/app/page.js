'use client';

import { useEffect, useState } from 'react';
import { listTickets, getTicket, reserveTicket, releaseTicket, getUser } from '../utils/api';
import TicketsListView from './components/TicketsListView';
import TicketDetailsView from './components/TicketDetailsView';
import CartView from './components/CartView';
import PurchaseHistoryView from './components/PurchaseHistoryView';
import { getUserCart } from '../utils/api';

export default function Page() {
  // Initialize userId from localStorage, default to 0
  const getInitialUserId = () => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('userId');
      return stored !== null ? Number(stored) : 0;
    }
    return 0;
  };

  const [view, setView] = useState('list'); // 'list' | 'detail' | 'cart' | 'purchaseHistory'
  const [ticket, setTicket] = useState(null);
  const [tickets, setTickets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');
  const [userCart, setUserCart] = useState([]);
  const [walletBalance, setWalletBalance] = useState(0);
  const [userObj, setUserObj] = useState(null);
  const [countdown, setCountdown] = useState(null);
  const [userId, setUserId] = useState(getInitialUserId()); // 0 or 1

  // Store userId in localStorage whenever it changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('userId', userId);
    }
  }, [userId]);

  // Fetch user cart and wallet when userId changes
  useEffect(() => {
    (async () => {
      try {
        setMsg('');
        setCountdown(null);
        const user = await getUser(userId);
        setUserObj(user);
        setUserCart(user.cart || []);
        setWalletBalance(user.wallet_balance || 0);
      } catch (e) {
        console.log('Error fetching user cart:', e);
        setUserObj(null);
        setUserCart([]);
        setWalletBalance(0);
      }
    })();
  }, [userId]);

  useEffect(() => {
    if (view === 'list') {
      (async () => {
        setLoading(true);
        try {
          const tickets = await listTickets();
          console.log('listTickets response:', tickets);
          setTickets(tickets.items || []);
        } catch (e) {
          setMsg(e.message);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [view]);

  useEffect(() => {
    if (view === 'detail' && selectedId) {
      (async () => {
        setLoading(true);
        try {
          const ticket = await getTicket(selectedId);
          setTicket(ticket);
        } catch (e) {
          setMsg(e.message);
        } finally {
          setLoading(false);
        }
      })();
    }
  }, [view, selectedId]);

  const openTicket = (id) => {
    setSelectedId(id);
    setView('detail');
  };

  // Refresh both cart and wallet balance
  const refreshUser = async () => {
    try {
      const user = await getUser(userId);
      setUserObj(user);
      setUserCart(user.cart || []);
      setWalletBalance(user.wallet_balance || 0);
    } catch (e) {
      console.log('Error refreshing user:', e);
    }
  };

  // Keep refreshCart for components that only need cart
  const refreshCart = async () => {
    try {
      const userCart = await getUserCart(userId);
      setUserCart(userCart);
    } catch (e) {
      console.log('Error refreshing cart:', e);
    }
  };

  const onReserve = async (qty = 1) => {
    try {
      setLoading(true);
      await reserveTicket(selectedId, qty);
      setMsg('Reserved successfully.');
      const fresh = await getTicket(selectedId);
      setTicket(fresh);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  const onRelease = async (qty = 1) => {
    try {
      setLoading(true);
      await releaseTicket(selectedId, qty);
      setMsg('Released successfully.');
      const fresh = await getTicket(selectedId);
      setTicket(fresh);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCartClick = async () => {
    setLoading(true);
    setMsg('');
    setView('cart');
    try {
      const userCart = await getUserCart(userId);
      setUserCart(userCart);
    } catch (e) {
      setMsg(e.message);
    } finally {
      setLoading(false);
    }
  };

  // Countdown timer for cart
  useEffect(() => {
    if (userCart && userCart.created_at) {
      const created = new Date(userCart.created_at * 1000).getTime();
      const expires = created + 5 * 60 * 1000; // 5 minutes in ms
      const updateCountdown = () => {
        const now = Date.now();
        const diff = Math.max(0, Math.floor((expires - now) / 1000));
        setCountdown(diff);
      };
      updateCountdown();
      const interval = setInterval(updateCountdown, 1000);
      return () => clearInterval(interval);
    } else {
      setCountdown(null);
    }
  }, [userCart?.created_at]);

  function formatCountdown(seconds) {
    if (seconds == null) return '--:--';
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  }

  return (
    <div style={{ fontFamily: 'sans-serif', padding: 16, position: 'relative', minHeight: '100vh' }}>
      {/* Wallet Balance Top Left */}
      <div style={{ position: 'absolute', top: 16, left: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
        <span style={{ fontWeight: 'bold', fontSize: 18, color: '#333' }}>
          Wallet: ${walletBalance.toFixed(2)}
        </span>
        {view !== 'purchaseHistory' && (
          <button
            style={{ padding: '6px 14px', fontWeight: 'bold', fontSize: 14, background: '#eee', border: '1px solid #aaa', borderRadius: 4, cursor: 'pointer' }}
            onClick={() => setView('purchaseHistory')}
          >
            Purchase History
          </button>
        )}
      </div>
      {/* User Switcher Top Center */}
      <div style={{ position: 'absolute', top: 16, left: '50%', transform: 'translateX(-50%)', display: 'flex', gap: 8 }}>
        <button
          style={{ padding: '8px 16px', fontWeight: 'bold', cursor: userId === 0 ? 'default' : 'pointer', background: userId === 0 ? '#ccc' : '#eee', border: '1px solid #aaa', borderRadius: 4 }}
          disabled={userId === 0}
          onClick={() => {
            setUserId(0);
            if (typeof window !== 'undefined') localStorage.setItem('userId', 0);
          }}
        >
          Switch to User 0
        </button>
        <button
          style={{ padding: '8px 16px', fontWeight: 'bold', cursor: userId === 1 ? 'default' : 'pointer', background: userId === 1 ? '#ccc' : '#eee', border: '1px solid #aaa', borderRadius: 4 }}
          disabled={userId === 1}
          onClick={() => {
            setUserId(1);
            if (typeof window !== 'undefined') localStorage.setItem('userId', 1);
          }}
        >
          Switch to User 1
        </button>
      </div>
      {view !== 'cart' ? (
        <div style={{ position: 'absolute', top: 16, right: 16, display: 'flex', alignItems: 'center', gap: 12 }}>
          {userCart && userCart.created_at && (
            <span style={{ color: countdown === 0 ? 'red' : '#888', fontWeight: 'bold', fontSize: 16, minWidth: 60, textAlign: 'right' }}>
              Time Left To Checkout: {formatCountdown(countdown)}
            </span>
          )}
          <button
            style={{ padding: '8px 16px', fontWeight: 'bold', cursor: 'pointer' }}
            onClick={handleCartClick}
          >
            Cart
          </button>
        </div>
      ) : (
        <div style={{ position: 'absolute', top: 16, right: 16 }}>
          {userCart && userCart.created_at && (
            <span style={{ color: countdown === 0 ? 'red' : '#888', fontWeight: 'bold', fontSize: 16, minWidth: 60, textAlign: 'right' }}>
              Time Left To Checkout: {formatCountdown(countdown)}
            </span>
          )}
        </div>
      )}
      <div style={{ marginTop: 48 }}>
        {view === 'purchaseHistory' ? (
          <PurchaseHistoryView user={userObj} onBack={() => setView('list')} />
        ) : view === 'cart' ? (
          <CartView
            userId={userId}
            userCart={userCart}
            loading={loading}
            msg={msg}
            onBack={() => {
              setView('list');
              setMsg('');
              refreshUser(); // Refresh cart and wallet when returning from cart view
            }}
            refreshCart={refreshCart}
          />
        ) : view === 'detail' && ticket ? (
          <TicketDetailsView
            userId={userId}
            detail={ticket}
            loading={loading}
            msg={msg}
            onBack={() => {
              setView('list');
              setMsg('');
            }}
            onReserve={onReserve}
            onRelease={onRelease}
            refreshCart={refreshCart}
            refreshTicket={async () => {
              const fresh = await getTicket(selectedId);
              setTicket(fresh);
            }}
          />
        ) : (
          <TicketsListView
            tickets={tickets}
            loading={loading}
            msg={msg}
            openTicket={openTicket}
          />
        )}
      </div>
    </div>
  );
}
