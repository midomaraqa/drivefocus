/**
 * DRIVEFOCUS - CLOUD FUNCTIONS
 * Secure server-side operations
 */

const functions = require('firebase-functions');
const admin = require('firebase-admin');

admin.initializeApp();
const db = admin.firestore();

// =============================================
// CONFIGURATION - Set these in Firebase Console
// Functions > Configuration
// =============================================
// firebase functions:config:set stripe.secret_key="sk_live_xxx"
// firebase functions:config:set stripe.webhook_secret="whsec_xxx"

const stripe = require('stripe')(functions.config().stripe?.secret_key || process.env.STRIPE_SECRET_KEY);

// =============================================
// CORS CONFIGURATION
// =============================================
const cors = require('cors')({ 
    origin: [
        'https://drivefocus-dc105.web.app',
        'https://drivefocus-dc105.firebaseapp.com',
        'http://localhost:5000',
        'http://localhost:3000',
        'http://127.0.0.1:5000'
    ],
    credentials: true
});

// =============================================
// HELPER: Wrap function with CORS
// =============================================
function corsHandler(handler) {
    return functions.https.onRequest((req, res) => {
        cors(req, res, () => handler(req, res));
    });
}

// =============================================
// COMPLETE SESSION - Award credits securely
// =============================================
exports.completeSession = functions.https.onCall(async (data, context) => {
    // Verify authentication
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
    }
    
    const userId = context.auth.uid;
    const { routeId, duration, distance, routeReward } = data;
    
    // Validate inputs
    if (!routeId || typeof duration !== 'number' || typeof distance !== 'number') {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid session data');
    }
    
    // Validate reasonable values
    if (duration < 0 || duration > 14400) { // Max 4 hours
        throw new functions.https.HttpsError('invalid-argument', 'Invalid duration');
    }
    
    if (distance < 0 || distance > 200) { // Max 200 miles
        throw new functions.https.HttpsError('invalid-argument', 'Invalid distance');
    }
    
    // Calculate credits (server-side calculation for security)
    // Base reward from route, capped at reasonable amount
    const baseReward = Math.min(routeReward || 10, 50);
    
    // Bonus for longer sessions (1 credit per 5 minutes, max 20 bonus)
    const timeBonus = Math.min(Math.floor(duration / 300), 20);
    
    const totalCredits = baseReward + timeBonus;
    
    // Rate limiting: Check for recent sessions from this user
    const recentSessions = await db.collection('sessions')
        .where('userId', '==', userId)
        .where('timestamp', '>', admin.firestore.Timestamp.fromDate(new Date(Date.now() - 60000))) // Last minute
        .get();
    
    if (recentSessions.size > 2) {
        throw new functions.https.HttpsError('resource-exhausted', 'Too many requests. Please wait.');
    }
    
    // Create session record
    const sessionRef = await db.collection('sessions').add({
        userId,
        routeId,
        duration,
        distance,
        creditsAwarded: totalCredits,
        timestamp: admin.firestore.FieldValue.serverTimestamp()
    });
    
    // Update user's credits and stats atomically
    await db.collection('users').doc(userId).update({
        credits: admin.firestore.FieldValue.increment(totalCredits),
        routesCompleted: admin.firestore.FieldValue.increment(1),
        totalDriveTime: admin.firestore.FieldValue.increment(duration),
        totalDistance: admin.firestore.FieldValue.increment(distance),
        lastActive: admin.firestore.FieldValue.serverTimestamp()
    });
    
    return {
        success: true,
        creditsAwarded: totalCredits,
        sessionId: sessionRef.id
    };
});

// =============================================
// PURCHASE CAR - Spend credits securely
// =============================================
exports.purchaseCar = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
    }
    
    const userId = context.auth.uid;
    const { carId, price } = data;
    
    // Validate car exists and price is correct
    const validCars = {
        'sedan': 0,
        'sports': 100,
        'suv': 150,
        'classic': 200,
        'truck': 175,
        'electric': 250,
        'supercar': 500
    };
    
    if (!(carId in validCars) || validCars[carId] !== price) {
        throw new functions.https.HttpsError('invalid-argument', 'Invalid car or price');
    }
    
    // Get user's current data
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'User not found');
    }
    
    const userData = userDoc.data();
    
    // Check if user has enough credits
    if ((userData.credits || 0) < price) {
        throw new functions.https.HttpsError('failed-precondition', 'Not enough credits');
    }
    
    // Check if user already owns this car
    const ownedCars = userData.ownedCars || ['sedan'];
    if (ownedCars.includes(carId)) {
        throw new functions.https.HttpsError('already-exists', 'Car already owned');
    }
    
    // Deduct credits and add car
    await db.collection('users').doc(userId).update({
        credits: admin.firestore.FieldValue.increment(-price),
        ownedCars: admin.firestore.FieldValue.arrayUnion(carId),
        selectedCar: carId
    });
    
    return {
        success: true,
        carId,
        newBalance: (userData.credits || 0) - price
    };
});

// =============================================
// CREATE CHECKOUT SESSION - Stripe payments
// =============================================
exports.createCheckoutSession = corsHandler(async (req, res) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }
    
    try {
        const { packageId, userId } = req.body;
        
        if (!packageId || !userId) {
            return res.status(400).json({ error: 'Missing packageId or userId' });
        }
        
        // Validate package
        const packages = {
            small: { credits: 50, price: 99, name: '50 Credits' },
            medium: { credits: 200, price: 299, name: '200 Credits' },
            large: { credits: 500, price: 599, name: '500 Credits' }
        };
        
        const pkg = packages[packageId];
        if (!pkg) {
            return res.status(400).json({ error: 'Invalid package' });
        }
        
        // Create Stripe checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'gbp',
                    product_data: {
                        name: `DriveFocus - ${pkg.name}`,
                        description: `${pkg.credits} credits for DriveFocus`
                    },
                    unit_amount: pkg.price
                },
                quantity: 1
            }],
            mode: 'payment',
            success_url: `https://drivefocus-dc105.web.app/?payment_success=true&package=${packageId}`,
            cancel_url: 'https://drivefocus-dc105.web.app/',
            metadata: {
                userId,
                packageId,
                credits: pkg.credits.toString()
            }
        });
        
        return res.json({ url: session.url });
    } catch (error) {
        console.error('Checkout error:', error);
        return res.status(500).json({ error: 'Failed to create checkout session' });
    }
});

// =============================================
// CREATE DONATION SESSION
// =============================================
exports.createDonationSession = corsHandler(async (req, res) => {
    if (req.method !== 'POST') {
        return res.status(405).json({ error: 'Method not allowed' });
    }
    
    try {
        const { amount } = req.body;
        
        if (!amount || amount < 1 || amount > 100) {
            return res.status(400).json({ error: 'Invalid amount (1-100)' });
        }
        
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items: [{
                price_data: {
                    currency: 'gbp',
                    product_data: {
                        name: 'DriveFocus Donation',
                        description: 'Thank you for supporting DriveFocus!'
                    },
                    unit_amount: amount * 100
                },
                quantity: 1
            }],
            mode: 'payment',
            success_url: `https://drivefocus-dc105.web.app/?payment_success=true&donation=${amount}`,
            cancel_url: 'https://drivefocus-dc105.web.app/'
        });
        
        return res.json({ url: session.url });
    } catch (error) {
        console.error('Donation error:', error);
        return res.status(500).json({ error: 'Failed to create donation session' });
    }
});

// =============================================
// STRIPE WEBHOOK - Handle successful payments
// =============================================
exports.stripeWebhook = functions.https.onRequest(async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = functions.config().stripe?.webhook_secret || process.env.STRIPE_WEBHOOK_SECRET;
    
    let event;
    
    try {
        event = stripe.webhooks.constructEvent(req.rawBody, sig, webhookSecret);
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }
    
    // Handle successful payment
    if (event.type === 'checkout.session.completed') {
        const session = event.data.object;
        
        // Check if this is a credit purchase (has metadata)
        if (session.metadata && session.metadata.userId && session.metadata.credits) {
            const userId = session.metadata.userId;
            const credits = parseInt(session.metadata.credits);
            const packageId = session.metadata.packageId;
            
            try {
                // Add credits to user
                await db.collection('users').doc(userId).update({
                    credits: admin.firestore.FieldValue.increment(credits)
                });
                
                // Record the purchase
                await db.collection('purchases').add({
                    userId,
                    packageId,
                    credits,
                    amount: session.amount_total,
                    currency: session.currency,
                    stripeSessionId: session.id,
                    timestamp: admin.firestore.FieldValue.serverTimestamp()
                });
                
                console.log(`Added ${credits} credits to user ${userId}`);
            } catch (error) {
                console.error('Error processing payment:', error);
                return res.status(500).send('Error processing payment');
            }
        }
    }
    
    return res.json({ received: true });
});

// =============================================
// GET USER STATS - Secure endpoint
// =============================================
exports.getUserStats = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Must be logged in');
    }
    
    const userId = context.auth.uid;
    
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) {
        throw new functions.https.HttpsError('not-found', 'User not found');
    }
    
    const userData = userDoc.data();
    
    // Return only safe data
    return {
        credits: userData.credits || 0,
        routesCompleted: userData.routesCompleted || 0,
        totalDriveTime: userData.totalDriveTime || 0,
        totalDistance: userData.totalDistance || 0,
        ownedCars: userData.ownedCars || ['sedan'],
        selectedCar: userData.selectedCar || 'sedan'
    };
});
