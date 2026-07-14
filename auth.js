/* =============================================
   DRIVEFOCUS - AUTHENTICATION
   Firebase Auth + Firestore
============================================== */

// =============================================
// INITIALIZE FIREBASE (uses CONFIG from config.js)
// =============================================
firebase.initializeApp(CONFIG.FIREBASE);
const auth = firebase.auth();
const db = firebase.firestore();

// =============================================
// CURRENT USER STATE
// =============================================
let currentUser = null;
let isGuest = false;

// User data
let userData = {
    credits: 0,
    routesCompleted: 0,
    totalDriveTime: 0,
    totalDistance: 0,
    weeklyStats: {
        week: '',
        time: 0,
        distance: 0,
        routes: 0
    },
    streak: 0,
    lastDriveDate: null
};

// =============================================
// AUTHENTICATION STATE LISTENER
// =============================================
auth.onAuthStateChanged(async function(user) {
    if (user) {
        currentUser = user;
        await loadUserData(user.uid);
        showLoggedInUI();
    } else {
        currentUser = null;
        showLoggedOutUI();
    }
});

// =============================================
// SIGN UP WITH EMAIL
// =============================================
async function signUpWithEmail(email, password, displayName) {
    try {
        const result = await auth.createUserWithEmailAndPassword(email, password);
        await result.user.updateProfile({ displayName: displayName });
        
        // Create user document in Firestore
        await db.collection('users').doc(result.user.uid).set({
            email: email,
            displayName: displayName,
            credits: 0,
            routesCompleted: 0,
            totalDriveTime: 0,
            totalDistance: 0,
            weeklyStats: {
                week: getWeekKey(),
                time: 0,
                distance: 0,
                routes: 0
            },
            streak: 0,
            lastDriveDate: null,
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// =============================================
// SIGN IN WITH EMAIL
// =============================================
async function signInWithEmail(email, password) {
    try {
        await auth.signInWithEmailAndPassword(email, password);
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// =============================================
// SIGN IN WITH GOOGLE
// =============================================
async function signInWithGoogle() {
    try {
        const provider = new firebase.auth.GoogleAuthProvider();
        const result = await auth.signInWithPopup(provider);
        
        // Check if user document exists, if not create one
        const userDoc = await db.collection('users').doc(result.user.uid).get();
        if (!userDoc.exists) {
            await db.collection('users').doc(result.user.uid).set({
                email: result.user.email,
                displayName: result.user.displayName,
                credits: 0,
                routesCompleted: 0,
                totalDriveTime: 0,
                totalDistance: 0,
                weeklyStats: {
                    week: getWeekKey(),
                    time: 0,
                    distance: 0,
                    routes: 0
                },
                streak: 0,
                lastDriveDate: null,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            });
        }
        
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// =============================================
// SIGN OUT
// =============================================
async function signOut() {
    try {
        await auth.signOut();
        return { success: true };
    } catch (error) {
        return { success: false, error: error.message };
    }
}

// =============================================
// GET WEEK KEY (for weekly stats reset)
// =============================================
function getWeekKey() {
    var now = new Date();
    var startOfYear = new Date(now.getFullYear(), 0, 1);
    var days = Math.floor((now - startOfYear) / (24 * 60 * 60 * 1000));
    var weekNum = Math.ceil((days + startOfYear.getDay() + 1) / 7);
    return now.getFullYear() + '-W' + weekNum;
}

// =============================================
// LOAD USER DATA
// =============================================
async function loadUserData(uid) {
    try {
        const doc = await db.collection('users').doc(uid).get();
        if (doc.exists) {
            userData = doc.data();
            
            // Initialize weeklyStats if missing
            if (!userData.weeklyStats) {
                userData.weeklyStats = {
                    week: getWeekKey(),
                    time: 0,
                    distance: 0,
                    routes: 0
                };
            }
            
            // Check if it's a new week - reset weekly stats
            var currentWeek = getWeekKey();
            if (userData.weeklyStats.week !== currentWeek) {
                userData.weeklyStats = {
                    week: currentWeek,
                    time:  0,
                    distance:  0,
                    routes:  0
                };
                // Save reset to Firebase
                await db.collection('users').doc(uid).update({
                    weeklyStats: userData.weeklyStats
                });
            }
            
            // ✅ FIXED: Check streak properly
            if (userData.lastDriveDate) {
                var today = new Date();
                today.setHours(0, 0, 0, 0);
                
                // Parse the stored date string properly
                var lastDriveStr = userData.lastDriveDate;
                var lastDate = new Date(lastDriveStr);
                lastDate.setHours(0, 0, 0, 0);
                
                // Calculate difference in days
                var diffMs = today.getTime() - lastDate.getTime();
                var diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
                
                console.log('Streak check - Last drive:', lastDriveStr, 'Today:', today.toDateString(), 'Diff days:', diffDays);
                
                // Only reset if MORE than 1 day has passed (streak broken)
                // diffDays = 0:  drove today (keep streak)
                // diffDays = 1: drove yesterday (keep streak)  
                // diffDays > 1: streak broken (reset)
                if (diffDays > 1) {
                    console.log('Streak broken - resetting to 0');
                    userData. streak = 0;
                    await db.collection('users').doc(uid).update({
                        streak: 0
                    });
                } else {
                    console.log('Streak intact:', userData.streak);
                }
            }
            
            updateCreditsDisplay();
            
            // Update home stats immediately
            if (typeof updateHomeStats === 'function') {
                updateHomeStats();
            }
        }
    } catch (error) {
        console.error('Error loading user data:', error);
    }
}
// =============================================
// ADD CREDITS
// =============================================
async function addCredits(amount) {
    // For guests, just update locally (not saved)
    if (isGuest || !currentUser) {
        userData.credits = Math.max(0, (userData.credits || 0) + amount);
        if (amount > 0) {
            userData.routesCompleted = (userData.routesCompleted || 0) + 1;
        }
        updateCreditsDisplay();
        if (amount > 0) {
            showCreditEarned(amount);
        }
        return;
    }
    
    // For logged in users, save to Firebase
    try {
        userData.credits = Math.max(0, (userData.credits || 0) + amount);
        if (amount > 0) {
            userData.routesCompleted = (userData.routesCompleted || 0) + 1;
        }
        
        const updateData = {
            credits: firebase.firestore.FieldValue.increment(amount)
        };
        
        if (amount > 0) {
            updateData.routesCompleted = firebase.firestore.FieldValue.increment(1);
        }
        
        await db.collection('users').doc(currentUser.uid).update(updateData);
        
        updateCreditsDisplay();
        if (amount > 0) {
            showCreditEarned(amount);
        }
    } catch (error) {
        console.error('Error adding credits:', error);
    }
}

// =============================================
// UPDATE WEEKLY STATS (syncs to Firebase)
// =============================================
async function updateWeeklyStats(seconds, distance) {
    // For guests, don't save
    if (isGuest || !currentUser) {
        return;
    }
    
    try {
        var currentWeek = getWeekKey();
        
        // Check if new week
        if (!userData.weeklyStats || userData.weeklyStats.week !== currentWeek) {
            userData.weeklyStats = {
                week: currentWeek,
                time: 0,
                distance: 0,
                routes: 0
            };
        }
        
        // Add to weekly totals
        userData.weeklyStats.time += seconds;
        userData.weeklyStats.distance += distance;
        userData.weeklyStats.routes += 1;
        
        // Also update total stats
        userData.totalDriveTime = (userData.totalDriveTime || 0) + seconds;
        userData.totalDistance = (userData.totalDistance || 0) + distance;
        
        // Save to Firebase
        await db.collection('users').doc(currentUser.uid).update({
            weeklyStats: userData.weeklyStats,
            totalDriveTime: firebase.firestore.FieldValue.increment(seconds),
            totalDistance: firebase.firestore.FieldValue.increment(distance)
        });
        
        // Update UI
        if (typeof updateHomeStats === 'function') {
            updateHomeStats();
        }
    } catch (error) {
        console.error('Error updating weekly stats:', error);
    }
}

// =============================================
// UPDATE STREAK (syncs to Firebase)
// =============================================
async function updateStreakFirebase() {
    // For guests, don't save
    if (isGuest || ! currentUser) {
        return;
    }
    
    try {
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        var todayStr = today.toDateString();  // "Thu Jan 10 2026"
        
        // Check if already drove today
        if (userData.lastDriveDate === todayStr) {
            console.log('Already drove today, streak unchanged:', userData.streak);
            return;  // Don't increment streak multiple times per day
        }
        
        // Parse last drive date
        var lastDate = null;
        if (userData.lastDriveDate) {
            lastDate = new Date(userData. lastDriveDate);
            lastDate.setHours(0, 0, 0, 0);
        }
        
        // Calculate days since last drive
        var diffDays = lastDate ? Math.round((today. getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)) : -1;
        
        console. log('Updating streak - Last:', userData.lastDriveDate, 'Today:', todayStr, 'Diff:', diffDays);
        
        if (diffDays === 1) {
            // Drove yesterday - continue streak
            userData.streak = (userData.streak || 0) + 1;
            console.log('Streak continued:', userData.streak);
        } else if (diffDays === 0) {
            // Already handled above, but just in case
            console.log('Same day drive, no change');
            return;
        } else {
            // First drive ever OR streak broken - start at 1
            userData.streak = 1;
            console.log('Streak started/reset to 1');
        }
        
        userData.lastDriveDate = todayStr;
        
        // Save to Firebase
        await db. collection('users').doc(currentUser.uid).update({
            streak: userData.streak,
            lastDriveDate: todayStr
        });
        
        // Update UI
        if (typeof updateHomeStats === 'function') {
            updateHomeStats();
        }
    } catch (error) {
        console.error('Error updating streak:', error);
    }
}

// =============================================
// UPDATE DRIVE TIME (deprecated - use updateWeeklyStats)
// =============================================
async function updateDriveTime(seconds) {
    // This function is now handled by updateWeeklyStats
    // Keeping for backwards compatibility
}

// =============================================
// UI FUNCTIONS
// =============================================
function updateCreditsDisplay() {
    const creditsEl = document.getElementById('user-credits');
    if (creditsEl) {
        creditsEl.textContent = userData.credits || 0;
    }
    
    // Also update shop display if open
    const shopCreditsEl = document.getElementById('shop-credits-display');
    if (shopCreditsEl) {
        shopCreditsEl.textContent = userData.credits || 0;
    }
}

function showCreditEarned(amount) {
    const notification = document.createElement('div');
    notification.className = 'credit-notification';
    notification.innerHTML = '+' + amount + ' Credits Earned!';
    document.body.appendChild(notification);
    
    setTimeout(function() {
        notification.classList.add('show');
    }, 100);
    
    setTimeout(function() {
        notification.classList.remove('show');
        setTimeout(function() {
            notification.remove();
        }, 300);
    }, 3000);
}

function showLoggedInUI() {
    // Hide landing page and auth modal
    if (typeof hideLandingPage === 'function') {
        hideLandingPage();
    }
    
    // Hide old auth screen (if it exists)
    const authScreen = document.getElementById('auth-screen');
    if (authScreen) {
        authScreen.style.display = 'none';
    }
    
    // Show home screen
    const homeScreen = document.getElementById('screen-home');
    if (homeScreen) {
        homeScreen.classList.add('active');
    }
    
    // Update user info display
    const userNameEl = document.getElementById('user-name');
    if (userNameEl && currentUser) {
        userNameEl.textContent = currentUser.displayName || currentUser.email.split('@')[0];
    }
    
    updateCreditsDisplay();
    
    // Update home stats immediately
    if (typeof updateHomeStats === 'function') {
        updateHomeStats();
    }
    
    // Reload car data from Firebase
    if (typeof loadCarData === 'function') {
        loadCarData();
    }
    
    // Hide loader
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.add('hidden');
    }
}

function showLoggedOutUI() {
    // Hide all app screens
    document.querySelectorAll('.screen').forEach(function(s) {
        s.classList.remove('active');
    });
    
    // Show landing page
    if (typeof showLandingPage === 'function') {
        showLandingPage();
    }
    
    // Hide old auth screen (we use landing page now)
    const authScreen = document.getElementById('auth-screen');
    if (authScreen) {
        authScreen.style.display = 'none';
    }
    
    // Hide loader
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.add('hidden');
    }
}

function showAuthError(message) {
    const errorEl = document.getElementById('auth-error');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
    }
}

// =============================================
// AUTH UI HANDLERS
// =============================================
function showAuthTab(tab) {
    document.querySelectorAll('.auth-tab').forEach(function(t) {
        t.classList.remove('active');
    });
    
    const tabBtn = document.querySelector('.auth-tab[onclick*="' + tab + '"]');
    if (tabBtn) {
        tabBtn.classList.add('active');
    }
    
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const authError = document.getElementById('auth-error');
    
    if (loginForm) loginForm.style.display = tab === 'login' ? 'flex' : 'none';
    if (signupForm) signupForm.style.display = tab === 'signup' ? 'flex' : 'none';
    if (authError) authError.style.display = 'none';
}

async function handleEmailLogin() {
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;
    
    if (!email || !password) {
        showAuthError('Please fill in all fields');
        return;
    }
    
    const result = await signInWithEmail(email, password);
    if (!result.success) {
        showAuthError(result.error);
    }
}

async function handleEmailSignup() {
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;
    
    if (!name || !email || !password) {
        showAuthError('Please fill in all fields');
        return;
    }
    
    if (password.length < 6) {
        showAuthError('Password must be at least 6 characters');
        return;
    }
    
    const result = await signUpWithEmail(email, password, name);
    if (!result.success) {
        showAuthError(result.error);
    }
}

async function handleGoogleSignIn() {
    const result = await signInWithGoogle();
    if (!result.success) {
        showAuthError(result.error);
    }
}

function handleSignOut() {
    // If guest, just go back to landing page
    if (isGuest) {
        isGuest = false;
        currentUser = null;
        userData = {
            credits: 0,
            routesCompleted: 0,
            totalDriveTime: 0,
            totalDistance: 0,
            weeklyStats: {
                week: '',
                time: 0,
                distance: 0,
                routes: 0
            },
            streak: 0,
            lastDriveDate: null
        };
        
        // Hide all screens
        document.querySelectorAll('.screen').forEach(function(s) {
            s.classList.remove('active');
        });
        
        // Show landing page
        if (typeof showLandingPage === 'function') {
            showLandingPage();
        }
        
        return;
    }
    
    // For logged in users, sign out from Firebase.
    // onAuthStateChanged shows the landing page on success; if the call
    // fails (offline, auth error) fall back to showing it directly.
    signOut().then(function(result) {
        if (!result || !result.success) {
            currentUser = null;
            showLoggedOutUI();
        }
    });
}

// =============================================
// CONTINUE AS GUEST
// =============================================
function continueAsGuest() {
    isGuest = true;
    currentUser = null;
    
    // Set default guest data (not saved)
    userData = {
        credits: 0,
        routesCompleted: 0,
        totalDriveTime: 0,
        totalDistance: 0,
        weeklyStats: {
            week: getWeekKey(),
            time: 0,
            distance: 0,
            routes: 0
        },
        streak: 0,
        lastDriveDate: null
    };
    
    // Hide landing page and auth modal
    if (typeof hideLandingPage === 'function') {
        hideLandingPage();
    }
    
    // Hide old auth screen
    const authScreen = document.getElementById('auth-screen');
    if (authScreen) {
        authScreen.style.display = 'none';
    }
    
    // Show home screen
    const homeScreen = document.getElementById('screen-home');
    if (homeScreen) {
        homeScreen.classList.add('active');
    }
    
    // Update UI for guest
    const userNameEl = document.getElementById('user-name');
    if (userNameEl) {
        userNameEl.textContent = 'Guest';
    }
    
    updateCreditsDisplay();
    
    // Update home stats
    if (typeof updateHomeStats === 'function') {
        updateHomeStats();
    }
    
    // Hide loader if visible
    const loader = document.getElementById('loader');
    if (loader) {
        loader.classList.add('hidden');
    }
}