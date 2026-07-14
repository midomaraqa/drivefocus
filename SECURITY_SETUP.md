# DriveFocus Security Setup Guide

## 🔐 Overview of Security Improvements

This guide covers all the security enhancements made to your DriveFocus app.

---

## 1. Firestore Security Rules

The `firestore.rules` file now protects your database:

### What's Protected:
- ✅ Users can only read/write their **own** data
- ✅ Credits can **only** be modified by Cloud Functions (not client-side)
- ✅ Session data is validated (max 4 hours, max 200 miles)
- ✅ Car purchases go through server validation
- ✅ Rate limiting prevents spam

### Deploy Rules:
```bash
firebase deploy --only firestore:rules
```

---

## 2. Cloud Functions

The `functions/index.js` file handles all sensitive operations server-side:

### Functions Created:
| Function | Purpose |
|----------|---------|
| `completeSession` | Securely awards credits after focus sessions |
| `purchaseCar` | Validates and processes car purchases |
| `createCheckoutSession` | Creates Stripe payment sessions |
| `createDonationSession` | Handles donation payments |
| `stripeWebhook` | Processes successful Stripe payments |
| `getUserStats` | Securely retrieves user statistics |

### Deploy Functions:
```bash
cd functions
npm install
cd ..
firebase deploy --only functions
```

### Set Stripe Secrets:
```bash
# Set your Stripe secret key (NEVER put this in client code!)
firebase functions:config:set stripe.secret_key="sk_live_YOUR_SECRET_KEY"

# Set your Stripe webhook secret
firebase functions:config:set stripe.webhook_secret="whsec_YOUR_WEBHOOK_SECRET"

# Deploy with new config
firebase deploy --only functions
```

---

## 3. Mapbox Token Restrictions

### ⚠️ Action Required - Do This Now!

1. Go to [Mapbox Account](https://account.mapbox.com/access-tokens/)
2. Click on your token (or create a new one)
3. Under "URL restrictions", add:
   - `https://drivefocus-dc105.web.app/*`
   - `https://drivefocus-dc105.firebaseapp.com/*`
   - `http://localhost:*` (for development)
4. Save the token

This prevents others from using your Mapbox token on their websites.

---

## 4. Stripe Webhook Setup

### ⚠️ Action Required!

1. Go to [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks)
2. Click "Add endpoint"
3. Enter URL: `https://us-central1-drivefocus-dc105.cloudfunctions.net/stripeWebhook`
4. Select events:
   - `checkout.session.completed`
5. Copy the signing secret and set it:
   ```bash
   firebase functions:config:set stripe.webhook_secret="whsec_xxx"
   firebase deploy --only functions
   ```

---

## 5. Full Deployment Checklist

### First-Time Setup:
```bash
# 1. Install Firebase CLI (if not installed)
npm install -g firebase-tools

# 2. Login to Firebase
firebase login

# 3. Initialize project (if needed)
firebase init

# 4. Install function dependencies
cd functions
npm install
cd ..

# 5. Set Stripe secrets
firebase functions:config:set stripe.secret_key="sk_live_xxx"
firebase functions:config:set stripe.webhook_secret="whsec_xxx"

# 6. Deploy everything
firebase deploy
```

### Regular Deployments:
```bash
# Deploy everything
firebase deploy

# Or deploy specific parts:
firebase deploy --only hosting
firebase deploy --only functions
firebase deploy --only firestore:rules
```

---

## 6. Security Checklist

### ✅ Completed:
- [x] Firestore rules prevent unauthorized access
- [x] Credits only awarded through Cloud Functions
- [x] Session validation (duration, distance limits)
- [x] Rate limiting on session completion
- [x] Car purchases validated server-side
- [x] Stripe payments processed securely
- [x] Webhook signature verification

### ⚠️ You Need To Do:
- [ ] Restrict Mapbox token by URL
- [ ] Set up Stripe webhook in dashboard
- [ ] Set Stripe secrets in Firebase config
- [ ] Deploy Firestore rules
- [ ] Deploy Cloud Functions
- [ ] Test the webhook endpoint

---

## 7. Testing Security

### Test Credit Protection:
1. Open browser console on your live site
2. Try running: `addCredits(99999)`
3. It should only update the UI temporarily
4. Refresh the page - credits should be back to original

### Test Firestore Rules:
1. Open browser console
2. Try: `db.collection('users').doc('some-other-user').get()`
3. Should get a permission denied error

### Test Rate Limiting:
1. Complete a session
2. Immediately try to complete another
3. Should get "Too many requests" error

---

## 8. Environment Variables Reference

### Client-Side (config.js) - SAFE TO EXPOSE:
- `MAPBOX_TOKEN` - Public token (restrict by URL!)
- `FIREBASE.*` - Firebase web config (public by design)
- `STRIPE_PUBLIC_KEY` - Publishable key (pk_live_...)
- `FUNCTIONS_URL` - Cloud Functions URL

### Server-Side (Firebase Config) - NEVER EXPOSE:
- `stripe.secret_key` - Stripe secret (sk_live_...)
- `stripe.webhook_secret` - Webhook signing secret (whsec_...)

---

## 9. Monitoring

### View Function Logs:
```bash
firebase functions:log
```

### View in Console:
1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project
3. Go to Functions → Logs

### Stripe Dashboard:
- Monitor payments at [Stripe Dashboard](https://dashboard.stripe.com)
- Check webhook attempts and failures

---

## Need Help?

If you encounter issues:
1. Check Firebase console for error logs
2. Verify all secrets are set correctly
3. Make sure Firestore rules are deployed
4. Test webhooks with Stripe CLI locally first
