/* =============================================
   DRIVEFOCUS - CONFIGURATION (EXAMPLE)

   Copy this file to `config.js` and fill in your own keys.
   `config.js` is gitignored so your keys stay out of the repo.

   All keys below are CLIENT-SAFE (they ship to the browser).
   Never put SECRET keys (sk_...) or service accounts in here.
============================================== */

const CONFIG = {
    // Mapbox — create a public token at https://account.mapbox.com/
    // Restrict it to your domain(s) to prevent abuse.
    MAPBOX_TOKEN: 'pk.YOUR_MAPBOX_PUBLIC_TOKEN',

    // Firebase Web config (Project settings -> Your apps -> Web)
    FIREBASE: {
        apiKey: "YOUR_FIREBASE_API_KEY",
        authDomain: "YOUR_PROJECT.firebaseapp.com",
        projectId: "YOUR_PROJECT",
        storageBucket: "YOUR_PROJECT.firebasestorage.app",
        messagingSenderId: "YOUR_SENDER_ID",
        appId: "YOUR_APP_ID",
        measurementId: "YOUR_MEASUREMENT_ID"
    },

    // Deployed Firebase Cloud Functions base URL
    FUNCTIONS_URL: 'https://us-central1-YOUR_PROJECT.cloudfunctions.net',

    // Stripe publishable key only (pk_...) — never the secret key
    STRIPE_PUBLIC_KEY: 'pk_live_or_test_YOUR_PUBLISHABLE_KEY',

    // Stripe Payment Links (Dashboard -> Payment Links)
    PAYMENT_LINKS: {
        small: 'https://buy.stripe.com/YOUR_LINK',
        medium: 'https://buy.stripe.com/YOUR_LINK',
        large: 'https://buy.stripe.com/YOUR_LINK',
        mega: 'https://buy.stripe.com/YOUR_LINK'
    },

    // Stripe donation links
    DONATION_LINKS: {
        1: 'https://buy.stripe.com/YOUR_LINK',
        3: 'https://buy.stripe.com/YOUR_LINK',
        5: 'https://buy.stripe.com/YOUR_LINK',
        10: 'https://buy.stripe.com/YOUR_LINK'
    }
};

// Make CONFIG available globally
window.CONFIG = CONFIG;
