# Tiered Ticketing System Frontend

This is the frontend for the Tiered Ticketing System, built with Next.js and React.

## Features
- Browse events and tickets
- Tiered ticket pricing display
- Add/remove tickets to/from cart
- Cart checkout and payment
- Wallet and purchase history display

## Setup
1. Clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure your `.env` file if needed (see backend for API URL and user ID).
4. Start the server:
   ```bash
   npm start
   ```
   Or Dev server:
   ```bash
   npm run dev
   ```

## Project Structure
- `src/app/` - Main app pages and components
- `src/app/components/` - UI components (CartView, TicketDetailsView, etc.)
- `src/utils/api.js` - API calls to backend

## Usage
- Switch users, browse tickets, add to cart, and checkout.
- View wallet balance and purchase history.

## Public Access
- http://d1q2tj12238xam.cloudfront.net/
- Note only accessible via http (not https)

## Notes
- I initially had some logic that filterd out tiers that were expired or that were
already bought. I removed that and showed all the tiers on the frontend due to the instructions
- Cart is cleared if insufficient funds on Payment to simulate 'failed' Payment