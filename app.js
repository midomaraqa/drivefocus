/* =============================================
   DRIVEFOCUS - APPLICATION
   Ambient Driving for Focus
============================================== */

// =============================================
// CONFIGURATION (uses CONFIG from config.js)
// =============================================
mapboxgl.accessToken = CONFIG.MAPBOX_TOKEN;

// Initialize Stripe
let stripe = null;
if (CONFIG.STRIPE_PUBLIC_KEY && !CONFIG.STRIPE_PUBLIC_KEY.includes('PutYour')) {
    stripe = Stripe(CONFIG.STRIPE_PUBLIC_KEY);
}

// =============================================
// DATA: Countries & Routes
// =============================================
const COUNTRIES = [
    { 
        id: 'uk', 
        name: 'United Kingdom', 
        flag: 'GB',
        image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=600&q=80', 
        subtitle: '4 routes',
        center: [-2, 54] 
    },
    { 
        id: 'germany', 
        name: 'Germany', 
        flag: 'DE',
        image: 'https://images.unsplash.com/photo-1467269204594-9661b134dd2b?w=600&q=80', 
        subtitle: '4 routes',
        center: [10, 51] 
    },
    { 
        id: 'usa', 
        name: 'United States', 
        flag: 'US',
        image: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=600&q=80', 
        subtitle: '4 routes',
        center: [-98, 39] 
    },
    { 
        id: 'japan', 
        name: 'Japan', 
        flag: 'JP',
        image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&q=80', 
        subtitle: '4 routes',
        center: [138, 36] 
    }
];

const ROUTES = {
    uk: [
        { id: 'uk1', name: 'London Night', subtitle: 'City lights cruise', duration: 12, reward: 15, start: [-0.1278, 51.5074], end: [-0.0903, 51.5155], limit: 30, image: 'https://images.unsplash.com/photo-1520986606214-8b456906c813?w=600&q=80' },
        { id: 'uk2', name: 'Cotswolds', subtitle: 'English countryside', duration: 18, reward: 20, start: [-1.7833, 51.9000], end: [-1.5300, 51.8500], limit: 50, image: 'https://images.unsplash.com/photo-1589459072535-550f4fae08d2?w=600&q=80' },
        { id: 'uk3', name: 'Lake District', subtitle: 'Mountain scenery', duration: 15, reward: 18, start: [-3.0886, 54.4609], end: [-2.9374, 54.4500], limit: 40, image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80' },
        { id: 'uk4', name: 'Scottish Highlands', subtitle: 'Wild and rugged', duration: 25, reward: 30, start: [-4.2518, 56.8198], end: [-5.1052, 56.6523], limit: 60, image: 'https://images.unsplash.com/photo-1565043589221-1a6fd9ae45c7?w=600&q=80' }
    ],
    germany: [
        // Berlin - Unter den Linden (famous straight boulevard)
        { id: 'de1', name: 'Berlin Boulevard', subtitle: 'Unter den Linden', duration: 10, reward: 15, start: [13.3777, 52.5163], end: [13.4105, 52.5170], limit: 50, image: 'https://images.unsplash.com/photo-1560969184-10fe8719e047?w=600&q=80' },
        // Düsseldorf - Königsallee (straight shopping avenue)
        { id: 'de2', name: 'Düsseldorf Kö', subtitle: 'Shopping boulevard', duration: 8, reward: 12, start: [6.7763, 51.2217], end: [6.7820, 51.2320], limit: 50, image: 'https://images.unsplash.com/photo-1745175367971-43f1868a34db?q=80&w=1170&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' },
        // Cologne - Rhine riverside (straight road along river)
        { id: 'de3', name: 'Cologne Rhine', subtitle: 'Riverside drive', duration: 12, reward: 15, start: [6.9603, 50.9375], end: [6.9680, 50.9550], limit: 50, image: 'https://images.unsplash.com/photo-1541849546-216549ae216d?w=600&q=80' },
        // Leipzig - Ring road (wide city boulevard)
        { id: 'de4', name: 'Leipzig Ring', subtitle: 'City ring road', duration: 10, reward: 14, start: [12.3731, 51.3397], end: [12.3850, 51.3450], limit: 50, image: 'https://images.unsplash.com/photo-1625305755484-619ac0500657?q=80&w=687&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D' }
    ],
    usa: [
        { id: 'us1', name: 'Pacific Coast', subtitle: 'California Highway 1', duration: 20, reward: 25, start: [-118.4912, 34.0195], end: [-118.8000, 34.0259], limit: 55, image: 'https://images.unsplash.com/photo-1449034446853-66c86144b0ad?w=600&q=80' },
        { id: 'us2', name: 'Las Vegas Strip', subtitle: 'Night city cruise', duration: 12, reward: 15, start: [-115.1728, 36.1147], end: [-115.1372, 36.1699], limit: 35, image: 'https://images.unsplash.com/photo-1605833556294-ea5c7a74f57d?w=600&q=80' },
        { id: 'us3', name: 'Miami Beach', subtitle: 'Ocean drive', duration: 15, reward: 18, start: [-80.1300, 25.7907], end: [-80.1918, 25.7617], limit: 30, image: 'https://images.unsplash.com/photo-1535498730771-e735b998cd64?w=600&q=80' },
        { id: 'us4', name: 'NYC Night', subtitle: 'Manhattan drive', duration: 14, reward: 18, start: [-73.9857, 40.7484], end: [-73.9712, 40.7831], limit: 25, image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600&q=80' }
    ],
    japan: [
        { id: 'jp1', name: 'Tokyo Night', subtitle: 'Neon city', duration: 15, reward: 20, start: [139.7016, 35.6595], end: [139.7454, 35.6762], limit: 40, image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=600&q=80' },
        { id: 'jp2', name: 'Mount Fuji', subtitle: 'Scenic loop', duration: 20, reward: 25, start: [138.7274, 35.3606], end: [138.8057, 35.3767], limit: 50, image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=600&q=80' },
        { id: 'jp3', name: 'Kyoto', subtitle: 'Ancient streets', duration: 18, reward: 22, start: [135.7681, 35.0116], end: [135.7288, 34.9944], limit: 30, image: 'https://images.unsplash.com/photo-1545569341-9eb8b30979d9?w=600&q=80' },
        { id: 'jp4', name: 'Osaka Loop', subtitle: 'City circuit', duration: 16, reward: 18, start: [135.5022, 34.6937], end: [135.4761, 34.6661], limit: 40, image: 'https://images.unsplash.com/photo-1590559899731-a382839e5549?w=600&q=80' }
    ]
};


// =============================================
// APPLICATION STATE
// =============================================
let map = null;
let selectedCountry = null;
let selectedRoute = null;
let isDriving = false;
let pathCoords = [];
let pathIndex = 0;
let currentSpeed = 0;
let tripStartTime = 0;
let totalDistance = 0;
let lastFrameTime = 0;
let animationId = null;
let sessionCreditsEarned = 0;
let actualRouteDuration = 0; // Mapbox-calculated duration
let pathSpeedLimits = []; // Speed limits for each segment
let currentSpeedLimit = 30; // Current speed limit in MPH
let smoothedTargetSpeed = 0; // For smooth speed transitions (V7.3)

// Update speed limit from Mapbox route annotations
// Track the last speed limit to prevent bouncing
var lastDisplayedSpeedLimit = 30;

function updateDynamicSpeedLimit(lng, lat) {
    // Calculate distance traveled (in km)
    var distanceTraveled = 0;
    var distEl = document.getElementById('dist-value');
    if (distEl) {
        distanceTraveled = parseFloat(distEl.textContent) || 0;
        // Convert to km if using miles
        if (usesMPH()) {
            distanceTraveled = distanceTraveled * 1.60934;
        }
    }
    
    // Get the Mapbox speed limit for current segment
    var mapboxLimit = null;
    if (pathSpeedLimits.length > 0) {
        var segmentIndex = Math.floor(pathIndex);
        if (segmentIndex >= 0 && segmentIndex < pathSpeedLimits.length) {
            mapboxLimit = pathSpeedLimits[segmentIndex];
        }
    }
    
    // Fallback if no Mapbox data
    if (mapboxLimit === null) {
        mapboxLimit = selectedRoute ? selectedRoute.limit : 30;
    }
    
    // During startup (first 1.5 km), apply realistic caps for town/side roads
    // No town road should be faster than 50 KPH / 30 MPH in first 0.5km
    // Then allow up to 70 KPH / 45 MPH until 1.5km
    if (distanceTraveled < 1.5) {
        var isMphCountry = usesMPH();
        var maxAllowed;
        
        if (distanceTraveled < 0.5) {
            // Town center - max 50 KPH / 30 MPH
            maxAllowed = isMphCountry ? 30 : kphToMph(50);
        } else if (distanceTraveled < 1.0) {
            // Leaving town - max 70 KPH / 40 MPH  
            maxAllowed = isMphCountry ? 40 : kphToMph(70);
        } else {
            // Approaching main road - max 100 KPH / 60 MPH
            maxAllowed = isMphCountry ? 60 : kphToMph(100);
        }
        
        // Cap the Mapbox limit to realistic values
        mapboxLimit = Math.min(mapboxLimit, maxAllowed);
        
        // Still only allow increases (no bouncing down)
        if (mapboxLimit > lastDisplayedSpeedLimit) {
            currentSpeedLimit = mapboxLimit;
            lastDisplayedSpeedLimit = mapboxLimit;
        } else {
            currentSpeedLimit = lastDisplayedSpeedLimit;
        }
    } else {
        // After 1.5 km, use Mapbox limits directly (can go up or down)
        currentSpeedLimit = mapboxLimit;
        lastDisplayedSpeedLimit = mapboxLimit;
    }
}

// Audio State
let audioCtx = null;
let tyreNoise = null;
let tyreGain = null;
let tyreFilter = null;

// Focus Goal Variables
let focusGoalMinutes = 0;
let focusGoalActive = false;
let goalStartTime = null;

// Settings
const settings = {
    tyreSound: true,
    tyreVolume: 0.5,
    loop: true,
    speed: true
};

// =============================================
// INITIALIZATION
// =============================================
window.onload = function() {
    initMap();
    initRevMeter();
    renderCountryCards();
    renderCarAvatar();
    loadCarData();
    
    // Load saved stats on startup
    loadSavedStats();
    updateHomeStats();

    // Hide loader after map loads
    const loader = document.getElementById('loader');
    if (loader) {
        setTimeout(function() {
            loader.classList.add('hidden');
        }, 1200);
    }
};

// =============================================
// MAP INITIALIZATION
// =============================================
function initMap() {
    if (!mapboxgl.accessToken || mapboxgl.accessToken.includes('PutYour')) {
        console.error('Mapbox access token is missing! Add it to config.js');
        return;
    }

    map = new mapboxgl.Map({
        container: 'map-layer',
        style: 'mapbox://styles/mapbox/navigation-night-v1',
        center: [-0.1276, 51.5074],
        zoom: 14,
        pitch: 60,
        bearing: 0,
        interactive: false
    });

    map.on('style.load', function() {
        map.setFog({
            'color': 'rgb(10, 10, 12)',
            'high-color': 'rgb(18, 18, 22)',
            'horizon-blend': 0.03,
            'space-color': 'rgb(5, 5, 8)',
            'star-intensity': 0.25
        });
    });

    // Gentle drift animation on homepage (FIXED: now inside initMap)
    let driftLat = 51.5074;
    setInterval(function() {
        if (document.getElementById('screen-home') &&
            document.getElementById('screen-home').classList.contains('active') &&
            map) {
            driftLat += 0.00002;
            map.jumpTo({ center: [-0.1276, driftLat] });
        }
    }, 50);
}

// =============================================
// REV METER (Homepage)
// =============================================
function initRevMeter() {
    // Analog cluster (only present on screens that render it)
    const ticks = document.getElementById('rev-ticks');
    if (ticks) {
        for (let i = 0; i <= 8; i++) {
            const angle = -130 + (i * 32.5);
            const tick = document.createElement('div');
            tick.className = 'rev-tick';
            if (i % 2 === 0) tick.classList.add('major');
            if (i >= 7) tick.classList.add('redline');
            tick.style.transform = 'rotate(' + angle + 'deg) translateX(-50%)';
            ticks.appendChild(tick);
        }
    }

    // Idle animation (also drives the digital RPM readout on the home tile)
    setInterval(function() {
        const homeScreen = document.getElementById('screen-home');
        if (homeScreen && homeScreen.classList.contains('active')) {
            const rpm = 800 + Math.random() * 80;
            const revValue = document.getElementById('rev-value');
            const revNeedle = document.getElementById('rev-needle');
            if (revValue) revValue.textContent = Math.round(rpm);
            if (revNeedle) {
                const angle = -130 + ((rpm / 8000) * 260);
                revNeedle.style.transform = 'translateX(-50%) rotate(' + angle + 'deg)';
            }
        }
    }, 100);
}

// =============================================
// AUDIO SYSTEM - Relaxing Tyre Sound
// =============================================
function initAudio() {
    if (audioCtx) return;
    
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    
    // Create pink noise for relaxing tyre/road sound
    const bufferSize = 4 * audioCtx.sampleRate;
    const noiseBuffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    
    // Generate pink noise (more relaxing than white noise)
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.96900 * b2 + white * 0.1538520;
        b3 = 0.86650 * b3 + white * 0.3104856;
        b4 = 0.55000 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.0168980;
        output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
        b6 = white * 0.115926;
    }

    tyreNoise = audioCtx.createBufferSource();
    tyreNoise.buffer = noiseBuffer;
    tyreNoise.loop = true;

    // Low-pass filter for smooth, relaxing sound
    tyreFilter = audioCtx.createBiquadFilter();
    tyreFilter.type = 'lowpass';
    tyreFilter.frequency.setValueAtTime(300, audioCtx.currentTime);
    tyreFilter.Q.setValueAtTime(0.5, audioCtx.currentTime);

    // Second filter for extra smoothness
    const smoothFilter = audioCtx.createBiquadFilter();
    smoothFilter.type = 'lowpass';
    smoothFilter.frequency.setValueAtTime(800, audioCtx.currentTime);

    tyreGain = audioCtx.createGain();
    tyreGain.gain.setValueAtTime(0, audioCtx.currentTime);

    tyreNoise.connect(tyreFilter);
    tyreFilter.connect(smoothFilter);
    smoothFilter.connect(tyreGain);
    tyreGain.connect(audioCtx.destination);
    tyreNoise.start();
}

function updateAudio(speed) {
    // If tyre sound is disabled, do nothing
    if (!settings.tyreSound) {
        if (tyreGain && audioCtx && audioCtx.state !== 'closed') {
            tyreGain.gain.setTargetAtTime(0, audioCtx.currentTime, 0.1);
        }
        return;
    }
    
    // Reinitialize audio if needed (e.g., after being toggled back on)
    if (!audioCtx || audioCtx.state === 'closed') {
        initAudio();
        return; // Let the next frame handle the audio update
    }
    
    // Safety check - make sure all audio nodes exist
    if (!tyreGain || !tyreFilter) {
        return;
    }

    const normalizedSpeed = Math.min(speed / 60, 1);
    
    // Tyre sound - gentle volume based on speed
    const baseVolume = settings.tyreVolume * 0.15;
    const targetVolume = normalizedSpeed * baseVolume;
    tyreGain.gain.setTargetAtTime(targetVolume, audioCtx.currentTime, 0.3);
    
    // Adjust filter frequency based on speed
    const filterFreq = 200 + (normalizedSpeed * 200);
    tyreFilter.frequency.setTargetAtTime(filterFreq, audioCtx.currentTime, 0.2);
}

function stopAudio() {
    if (tyreGain && audioCtx) {
        // Immediately set to 0
        tyreGain.gain.cancelScheduledValues(audioCtx.currentTime);
        tyreGain.gain.setValueAtTime(0, audioCtx.currentTime);
    }
    
    // Also stop and disconnect the noise source
    if (tyreNoise) {
        try {
            tyreNoise.stop();
        } catch(e) {}
        tyreNoise = null;
    }
    
    // Close audio context
    if (audioCtx && audioCtx.state !== 'closed') {
        try {
            audioCtx.close();
        } catch(e) {}
        audioCtx = null;
        tyreGain = null;
        tyreFilter = null;
    }
}

function toggleTyreSound() {
    const btn = document.getElementById('btn-sound');
    if (btn) {
        btn.classList.toggle('active');
        settings.tyreSound = btn.classList.contains('active');
    }
    
    if (!settings.tyreSound) {
        // Turn off - just mute the gain (don't destroy audio context)
        if (tyreGain && audioCtx) {
            tyreGain.gain.cancelScheduledValues(audioCtx.currentTime);
            tyreGain.gain.setValueAtTime(0, audioCtx.currentTime);
        }
    } else {
        // Turn back on - reinitialize audio if needed
        if (!audioCtx || audioCtx.state === 'closed') {
            initAudio();
        }
    }
}

function adjustVolume(value) {
    settings.tyreVolume = value / 100;
}

// =============================================
// RENDER FUNCTIONS
// =============================================
function renderCountryCards() {
    const container = document.getElementById('country-cards');
    if (!container) {
        console.error('Country cards container is missing!');
        return;
    }

    container.innerHTML = COUNTRIES.map(function(country) {
        return '<div class="select-card" data-id="' + country.id + '" onclick="selectCountry(\'' + country.id + '\')" onmouseenter="hoverCountry(\'' + country.id + '\')">' +
            '<div class="select-card-img" style="background-image: url(\'' + country.image + '\')"></div>' +
            '<div class="card-flag">' + country.flag + '</div>' +
            '<div class="select-card-content">' +
                '<div class="select-card-title">' + country.name + '</div>' +
                '<div class="select-card-subtitle">' + country.subtitle + '</div>' +
            '</div>' +
        '</div>';
    }).join('');
}

function renderRouteCards(countryId) {
    const routes = ROUTES[countryId] || [];
    const container = document.getElementById('route-cards');
    if (!container) return;

    // MPH vs KPH (limits are stored internally as MPH, converted for display only)
    var isMPH = (countryId === 'uk' || countryId === 'usa');
    var speedUnit = isMPH ? 'mph' : 'kph';

    container.innerHTML = routes.map(function(r, i) {
        // Convert + snap for display (e.g., 40 mph -> ~64 kph -> 60 kph)
        var displayLimit = formatSpeedLimit(r.limit, isMPH);

        return '<div class="select-card ' + (i === 0 ? 'active' : '') + '" data-id="' + r.id + '" onclick="selectRoute(\'' + r.id + '\')" onmouseenter="hoverRoute(\'' + r.id + '\')">' +
            '<div class="select-card-img" style="background-image: url(\'' + r.image + '\')"></div>' +
            '<div class="route-reward">FC ' + r.reward + '</div>' +
            '<div class="select-card-content">' +
                '<div class="select-card-title">' + r.name + '</div>' +
                '<div class="select-card-subtitle">' + r.subtitle + '</div>' +
                '<div class="route-meta">' +
                    '<span class="route-duration" id="duration-' + r.id + '">Loading...</span>' +
                    '<span class="route-limit">' + displayLimit + ' ' + speedUnit + '</span>' +
                '</div>' +
            '</div>' +
        '</div>';
    }).join('');

    // Fetch actual durations from Mapbox
    routes.forEach(function(r) {
        fetchRouteDuration(r, isMPH);
    });
}


function fetchRouteDuration(route, isMPH) {
    var url = 'https://api.mapbox.com/directions/v5/mapbox/driving/' + 
        route.start[0] + ',' + route.start[1] + ';' + route.end[0] + ',' + route.end[1] + 
        '?geometries=geojson&overview=full&access_token=' + mapboxgl.accessToken;
    
    fetch(url)
        .then(function(res) { return res.json(); })
        .then(function(data) {
            if (data.routes && data.routes[0]) {
                var duration = Math.round(data.routes[0].duration / 60);
                var distance = data.routes[0].distance / 1609; // miles
                
                // Convert distance if needed
                var displayDist = isMPH ? distance : distance * 1.60934;
                var distUnit = isMPH ? 'mi' : 'km';
                
                var el = document.getElementById('duration-' + route.id);
                if (el) {
                    el.textContent = duration + ' min • ' + displayDist.toFixed(1) + ' ' + distUnit;
                }
            }
        })
        .catch(function() {
            // Fallback to hardcoded duration
            var el = document.getElementById('duration-' + route.id);
            if (el) {
                el.textContent = route.duration + ' min';
            }
        });
}

function renderCarAvatar() {
    const avatarEl = document.getElementById('car-avatar');
    if (!avatarEl) return;
    
    // Rear view of car (looking from behind)
    avatarEl.innerHTML = '<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">' +
        '<defs>' +
            '<linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">' +
                '<stop offset="0%" stop-color="#e91e63"/>' +
                '<stop offset="100%" stop-color="#880e4f"/>' +
            '</linearGradient>' +
        '</defs>' +
        // Car body
        '<rect x="15" y="25" width="70" height="35" rx="4" fill="url(#bodyGrad)"/>' +
        // Roof/cabin
        '<rect x="22" y="8" width="56" height="22" rx="4" fill="url(#bodyGrad)"/>' +
        // Rear window
        '<rect x="27" y="12" width="46" height="14" rx="3" fill="rgba(100,180,255,0.3)"/>' +
        // Left tail light
        '<rect x="17" y="30" width="12" height="8" rx="2" fill="#ff0000"/>' +
        '<rect x="17" y="30" width="12" height="8" rx="2" fill="#ff0000" class="tail-light"/>' +
        // Right tail light
        '<rect x="71" y="30" width="12" height="8" rx="2" fill="#ff0000"/>' +
        '<rect x="71" y="30" width="12" height="8" rx="2" fill="#ff0000" class="tail-light"/>' +
        // License plate area
        '<rect x="35" y="42" width="30" height="10" rx="2" fill="#222"/>' +
        '<rect x="37" y="44" width="26" height="6" rx="1" fill="#fff"/>' +
        // Left wheel
        '<ellipse cx="20" cy="58" rx="8" ry="10" fill="#111"/>' +
        '<ellipse cx="20" cy="58" rx="5" ry="7" fill="#333"/>' +
        // Right wheel
        '<ellipse cx="80" cy="58" rx="8" ry="10" fill="#111"/>' +
        '<ellipse cx="80" cy="58" rx="5" ry="7" fill="#333"/>' +
        // Bumper
        '<rect x="18" y="55" width="64" height="5" rx="2" fill="#880e4f"/>' +
    '</svg>';
}

// =============================================
// NAVIGATION & SCREEN MANAGEMENT
// =============================================
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(function(screen) {
        screen.classList.remove('active');
    });

    const targetScreen = document.getElementById(screenId);
    if (targetScreen) {
        targetScreen.classList.add('active');
    }
}

function goToHome() {
    showScreen('screen-home');
    if (map) {
        map.jumpTo({ bearing: 0, pitch: 0 });
        map.jumpTo({ bearing: 0, pitch: 0 });
        map.flyTo({ 
            center: [-0.1276, 51.5074], 
            zoom: 12, 
            pitch: 0, 
            bearing: 0, 
            duration: 2500,
            essential: true,
            curve: 1.2,
            easing: function(t) {
                return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            }
        });
    }
    updateHomeStats();
}

function goToCountries() {
    showScreen('screen-countries');
    if (map) {
        map.flyTo({ 
            center: [10, 50], 
            zoom: 3.5, 
            pitch: 0, 
            bearing: 0, 
            duration: 2500,
            essential: true,
            curve: 1.2,
            easing: function(t) {
                return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            }
        });
    }
}

function hoverCountry(id) {
    const country = COUNTRIES.find(function(c) { return c.id === id; });
    
    document.querySelectorAll('#country-cards .select-card').forEach(function(card) {
        card.classList.toggle('active', card.dataset.id === id);
    });
    
    if (country && map) {
        map.flyTo({ 
            center: country.center, 
            zoom: 5, 
            pitch: 30,
            bearing: 0,
            duration: 2000,
            essential: true,
            easing: function(t) {
                // Smooth ease-in-out
                return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            }
        });
    }
}

function selectCountry(id) {
    selectedCountry = COUNTRIES.find(function(c) { return c.id === id; });
    var tabName = document.getElementById('routes-tab-name');
    if (tabName && selectedCountry) {
        tabName.textContent = selectedCountry.name;
    }
    renderRouteCards(id);
    showScreen('screen-routes');
    
    var routes = ROUTES[id];
    if (routes && routes[0] && map) {
        map.jumpTo({ bearing: 0, pitch: 0 });
        map.flyTo({ 
            center: routes[0].start, 
            zoom: 10, 
            pitch: 40, 
            duration: 2500,
            essential: true,
            curve: 1.2,
            easing: function(t) {
                return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            }
        });
    }
}

function hoverRoute(id) {
    if (!selectedCountry) return;
    var routes = ROUTES[selectedCountry.id];
    var route = routes.find(function(r) { return r.id === id; });
    
    document.querySelectorAll('#route-cards .select-card').forEach(function(card) {
        card.classList.toggle('active', card.dataset.id === id);
    });
    
    if (route && map) {
        map.flyTo({ 
            center: route.start, 
            zoom: 13,
            pitch: 50,
            bearing: 0,
            duration: 1800,
            essential: true,
            easing: function(t) {
                return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            }
        });
    }
}

function selectRoute(id) {
    if (!selectedCountry) return;
    var routes = ROUTES[selectedCountry.id];
    selectedRoute = routes.find(function(r) { return r.id === id; });
    
    // Reset speed limit state
    currentSpeedLimit = selectedRoute ? selectedRoute.limit : 30;
    lastSpeedLimitCheck = 0;
    
    showScreen('screen-drive');
    loadRoute();
}

function exitDrive() {
    isDriving = false;
    if (animationId) cancelAnimationFrame(animationId);
    stopAudio();
    stopAmbientSound();
    
    var btn = document.getElementById('btn-drive');
    if (btn) {
        btn.textContent = 'Start Focus';
        btn.classList.remove('parked');
    }
    
    resetGoal();
    actualRouteDuration = 0; // Reset for next route
    
    // Clean up route layers
    if (map) {
        if (map.getLayer('route')) map.removeLayer('route');
        if (map.getLayer('route-glow')) map.removeLayer('route-glow');
        if (map.getSource('route')) map.removeSource('route');
    }
    
    showScreen('screen-countries');
    if (map) {
        map.jumpTo({ bearing: 0, pitch: 0 });
        map.flyTo({ 
            center: [10, 50], 
            zoom: 3.5, 
            pitch: 0, 
            bearing: 0, 
            duration: 2500,
            essential: true,
            easing: function(t) {
                return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            }
        });
    }
}

// =============================================
// ROUTE LOADING
// =============================================
async function loadRoute() {
    if (!selectedRoute) return;

    var driveNameEl = document.getElementById('drive-name');
    var driveInfoEl = document.getElementById('drive-info');
    var speedLimitEl = document.getElementById('speed-limit');
    
    if (driveNameEl) driveNameEl.textContent = selectedRoute.name;
    if (driveInfoEl) driveInfoEl.textContent = 'Loading route...';
    
    // Set units based on country
    var speedUnitEl = document.getElementById('speed-unit') || document.querySelector('#screen-drive .speed-unit');
    var distLabelEl = document.getElementById('dist-label') || document.querySelector('#screen-drive .speed-panel .stat-block:nth-child(3) .stat-label');
    if (speedUnitEl) speedUnitEl.textContent = getSpeedUnit();
    if (distLabelEl) distLabelEl.textContent = getDistanceUnit();
    
    // Convert speed limit for display (snap KPH to sign-friendly values)
    var limitMph = selectedRoute.limit;

    var displayLimitText;
    if (limitMph > 200) {
        displayLimitText = '∞';
    } else if (usesMPH()) {
        displayLimitText = String(Math.round(limitMph));
    } else {
        var kph = limitMph * 1.60934;
        var snappedKph = Math.round(kph / 10) * 10; // 64 -> 60, 113 -> 110
        displayLimitText = String(snappedKph);
    }

    if (speedLimitEl) speedLimitEl.textContent = displayLimitText;




    // Clean up old layers first
    if (map) {
        if (map.getLayer('route')) map.removeLayer('route');
        if (map.getLayer('route-glow')) map.removeLayer('route-glow');
        if (map.getSource('route')) map.removeSource('route');
    }

    try {
        var start = selectedRoute.start;
        var end = selectedRoute.end;
        
var url = 'https://api.mapbox.com/directions/v5/mapbox/driving/' + 
    start[0] + ',' + start[1] + ';' + end[0] + ',' + end[1] + 
    '?geometries=geojson&overview=full&annotations=maxspeed&access_token=' + mapboxgl.accessToken;
        
        var res = await fetch(url);
        var data = await res.json();

        if (data.routes && data.routes[0]) {
            var routeData = data.routes[0];
            pathCoords = routeData.geometry.coordinates;

                // Extract speed limits from Mapbox annotations
        pathSpeedLimits = [];
        if (routeData.legs && routeData.legs[0] && routeData.legs[0].annotation && routeData.legs[0].annotation.maxspeed) {
            var maxspeeds = routeData.legs[0].annotation.maxspeed;
            maxspeeds.forEach(function(ms) {
                if (ms.speed != null) {
                    // Mapbox usually returns km/h, but some regions may return mph with a unit.
                    var unit = (ms.unit || '').toString().toLowerCase();
                    var mphVal = unit.includes('mph') ? ms.speed : (ms.speed * 0.621371);
                    pathSpeedLimits.push(Math.round(mphVal));
                } else if (ms.none) {
                    // No speed limit (Autobahn)
                    pathSpeedLimits.push(999);
                } else {
                    // Unknown - use route default
                    pathSpeedLimits.push(selectedRoute ? selectedRoute.limit : 30);
                }
            });
        } 
            
            // Calculate distance in correct units
            var distanceMiles = routeData.distance / 1609;
            var displayDistance = usesMPH() ? distanceMiles : distanceMiles * 1.60934;
            var distUnit = usesMPH() ? 'mi' : 'km';
            totalDistance = distanceMiles; // Keep in miles internally
            
            // Use the hardcoded duration from route data for consistency
            // Use the actual Mapbox-calculated duration
            var duration = Math.round(routeData.duration / 60);
            actualRouteDuration = duration; // Store for goal bar
        
            if (driveInfoEl) driveInfoEl.textContent = displayDistance.toFixed(1) + ' ' + distUnit + ' • ' + duration + ' min';

            if (map) {
                map.addSource('route', {
                    type: 'geojson',
                    data: { type: 'Feature', geometry: routeData.geometry }
                });

                map.addLayer({
                    id: 'route-glow',
                    type: 'line',
                    source: 'route',
                    layout: { 'line-join': 'round', 'line-cap': 'round' },
                    paint: { 'line-color': '#4285F4', 'line-width': 14, 'line-opacity': 0.3, 'line-blur': 3 }
                });

                map.addLayer({
                    id: 'route',
                    type: 'line',
                    source: 'route',
                    layout: { 'line-join': 'round', 'line-cap': 'round' },
                    paint: { 'line-color': '#4285F4', 'line-width': 6, 'line-opacity': 1 }
                });

                pathIndex = 0;
                currentSpeed = 0;
                var bearing = getBearing(pathCoords[0], pathCoords[Math.min(3, pathCoords.length - 1)]);
                
                // Smooth camera transition to start point
                map.jumpTo({ bearing: 0, pitch: 0 });
                map.flyTo({ 
                    center: pathCoords[0], 
                    zoom: 18, 
                    pitch: 60, 
                    bearing: bearing,
                    duration: 2000,
                    essential: true,
                    easing: function(t) {
                        return 1 - Math.pow(1 - t, 3);
                    }
                });
            }
        } else {
            handleRouteFallback();
        }
    } catch (err) {
        console.error('Route loading error:', err);
        handleRouteFallback();
    }
}

function handleRouteFallback() {
    var driveInfoEl = document.getElementById('drive-info');
    if (driveInfoEl) driveInfoEl.textContent = 'Route unavailable';
    
    if (!selectedRoute) return;
    
    var start = selectedRoute.start;
    var end = selectedRoute.end;
    var steps = 50;
    pathCoords = [];
    
    for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        pathCoords.push([
            start[0] + (end[0] - start[0]) * t,
            start[1] + (end[1] - start[1]) * t
        ]);
    }
    
    totalDistance = getDistanceKm(start, end) * 0.621;

    if (map) {
        map.addSource('route', {
            type: 'geojson',
            data: { type: 'Feature', geometry: { type: 'LineString', coordinates: pathCoords } }
        });

        map.addLayer({
            id: 'route-glow',
            type: 'line',
            source: 'route',
            paint: { 'line-color': '#4285F4', 'line-width': 14, 'line-opacity': 0.3, 'line-blur': 3 }
        });

        map.addLayer({
            id: 'route',
            type: 'line',
            source: 'route',
            paint: { 'line-color': '#4285F4', 'line-width': 6, 'line-opacity': 1 }
        });

        pathIndex = 0;
        currentSpeed = 0;
        
        // Smooth camera transition
        map.jumpTo({ bearing: 0, pitch: 0 });
        map.flyTo({ 
            center: start, 
            zoom: 18, 
            pitch: 65, 
            bearing: getBearing(start, end),
            duration: 2000,
            essential: true,
            easing: function(t) {
                return 1 - Math.pow(1 - t, 3);
            }
        });
    }
}

// =============================================
// DRIVING SYSTEM
// =============================================
function toggleDrive() {
    if (!isDriving) {
        showSeatbeltAnimation();
    } else {
        // Pause the session while showing confirmation
        if (animationId) {
            cancelAnimationFrame(animationId);
            animationId = null;
        }
        stopAudio();
        if (ambientAudio) {
            ambientAudio.pause();
        }
        
        showEndSessionModal();
    }
}

function showEndSessionModal() {
    var modal = document.getElementById('end-session-modal');
    if (modal) modal.classList.add('active');
}

function closeEndSessionModal() {
    var modal = document.getElementById('end-session-modal');
    if (modal) modal.classList.remove('active');
    
    // Resume driving
    if (isDriving) {
        lastFrameTime = performance.now();
        initAudio();
        if (ambientAudio && currentAmbient !== 'none') {
            ambientAudio.play().catch(function() {});
        }
        driveLoop();
    }
}

function confirmEndSession() {
    var modal = document.getElementById('end-session-modal');
    if (modal) modal.classList.remove('active');
    
    // Reset credits earned this session (no rewards for early exit)
    sessionCreditsEarned = 0;
    
    stopDrivingEarly();
}

function stopDrivingEarly() {
    isDriving = false;

    // Reset goal bar
    var goalBar = document.getElementById('focus-goal-bar');
    var goalProgress = document.getElementById('goal-progress');
    if (goalBar) goalBar.classList.remove('active', 'complete');
    if (goalProgress) {
        goalProgress.style.width = '0%';
        goalProgress.style.background = ''; // Reset to default gradient
    }
    var btn = document.getElementById('btn-drive');
    if (btn) {
        btn.textContent = 'Start Focus';
        btn.classList.remove('parked');
    }
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
        // Hide goal bar
    var goalBar = document.getElementById('focus-goal-bar');
    if (goalBar) goalBar.classList.remove('active', 'complete');
    }
    
    stopAudio();
    stopAmbientSound();
    
    currentSpeed = 0;
    var speedEl = document.getElementById('speed-value');
    if (speedEl) speedEl.textContent = '0';
    
    var pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) pauseBtn.classList.remove('visible');
    
    resetGoal();
    resetPauseState();
    
    // Clean up map layers
    if (map) {
        try {
            if (map.getLayer('route')) map.removeLayer('route');
            if (map.getLayer('route-glow')) map.removeLayer('route-glow');
            if (map.getSource('route')) map.removeSource('route');
        } catch(e) {}
    }
    
    // Go back to countries screen without showing summary
    showScreen('screen-countries');
    if (map) {
        map.flyTo({ 
            center: [10, 50], 
            zoom: 3.5, 
            pitch: 0, 
            bearing: 0,
            duration: 2500,
            essential: true
        });
    }
}
function startDriving() {
    sessionCreditsEarned = 0;
    isDriving = true;
    
    // Reset speed to 0 - car starts from standstill
    currentSpeed = 0;
    smoothedTargetSpeed = 0; // Reset smoothed target for V7.3 physics
    camInitialized = false;  // Camera snaps to the route heading on first frame
    sessionMilestones = {};
    
    // Start with realistic minimum speed limit
    // 20 MPH (UK/USA) or 30 KPH (Germany/Japan)
    var isMphCountry = usesMPH();
    var startLimit = isMphCountry ? 20 : kphToMph(30);
    currentSpeedLimit = startLimit;
    lastDisplayedSpeedLimit = startLimit;
    
    // Reset pause state for new session
    resetPauseState();
    
    var btn = document.getElementById('btn-drive');
    if (btn) {
        btn.textContent = 'End Session';
        btn.classList.add('parked');
    }
    var pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) pauseBtn.classList.add('visible');
    
    tripStartTime = Date.now();
    lastFrameTime = performance.now();

    initAudio();
    fetchRouteWeather(selectedRoute);
    driveLoop();
}

function stopDriving() {
    isDriving = false;

    var weatherChip = document.getElementById('drive-weather');
    if (weatherChip) weatherChip.classList.remove('visible');

    var btn = document.getElementById('btn-drive');
    if (btn) {
        btn.textContent = 'Start Focus';
        btn.classList.remove('parked');
    }

    // Hide goal bar
    var goalBar = document.getElementById('focus-goal-bar');
    if (goalBar) goalBar.classList.remove('active', 'complete');
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    stopAudio();
    stopAmbientSound();
    
    // Calculate session stats before resetting
    var sessionDuration = tripStartTime ? Math.floor((Date.now() - tripStartTime - totalPausedTime) / 1000) : 0;
    var sessionDistanceDisplay = parseFloat(document.getElementById('dist-value')?.textContent || '0');
    var sessionDistance = usesMPH() ? sessionDistanceDisplay : kphToMph(sessionDistanceDisplay);
    
    // --- FIX: Save to Local Storage immediately (Unconditionally) ---
    saveWeeklyStats(sessionDuration, sessionDistance);
    addCarMileage(sessionDistance);

    // Update home stats immediately after saving
    updateHomeStats();

    // Credits = minutes driven (floor), minimum 1 minute to earn anything
    var minutesDriven = Math.floor(sessionDuration / 60);
    if (minutesDriven >= 1) {
        sessionCreditsEarned = minutesDriven;
        
        // Add credits to user account
        if (typeof addCredits === 'function') {
            addCredits(minutesDriven);
        }
        
        // Save session stats to Cloud (if logged in)
        if (typeof userData !== 'undefined') {
            userData.totalDriveTime = (userData.totalDriveTime || 0) + sessionDuration;
            userData.totalDistance = (userData.totalDistance || 0) + sessionDistance;
            
            if (typeof updateDriveTime === 'function') {
                updateDriveTime(sessionDuration);
            }
        }
        
        // Update streak
        // NEW:
        if (typeof updateStreakFirebase === 'function') {
            updateStreakFirebase();
        }
    } else {
        sessionCreditsEarned = 0;
    }
    
    currentSpeed = 0;
    var speedEl = document.getElementById('speed-value');
    if (speedEl) speedEl.textContent = '0';
    
    var pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) pauseBtn.classList.remove('visible');
    
    resetGoal();
    resetPauseState();
    
    // Clean up map layers
    if (map) {
        try {
            if (map.getLayer('route')) map.removeLayer('route');
            if (map.getLayer('route-glow')) map.removeLayer('route-glow');
            if (map.getSource('route')) map.removeSource('route');
        } catch(e) {}
    }
    
    showSessionSummary();
}

// --- GLOBAL PHYSICS VARIABLES ---
var lastLogicTime = 0;
var stableTargetSpeed = 0;

// --- CAMERA SMOOTHING STATE ---
// The camera is moved once per frame with jumpTo and damped by hand;
// per-frame easeTo animations cancel each other and cause rubber-banding.
var camBearing = 0;
var camZoom = 18;
var camPitch = 60;
var camInitialized = false;

// Session milestone toasts (reset each session)
var sessionMilestones = {};

// =============================================
// LIVE WEATHER (Open-Meteo, free, no API key)
// Real conditions + local time at the route's location
// =============================================
function weatherLabel(code) {
    if (code === 0) return 'Clear';
    if (code <= 2) return 'Partly cloudy';
    if (code === 3) return 'Overcast';
    if (code === 45 || code === 48) return 'Foggy';
    if (code >= 51 && code <= 67) return 'Rain';
    if (code >= 71 && code <= 77) return 'Snow';
    if (code >= 80 && code <= 82) return 'Showers';
    if (code >= 95) return 'Thunderstorm';
    return 'Mild';
}

function fetchRouteWeather(route) {
    var chip = document.getElementById('drive-weather');
    if (chip) {
        chip.classList.remove('visible');
        chip.textContent = '';
    }
    if (!route || !route.start) return;

    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + route.start[1] +
        '&longitude=' + route.start[0] +
        '&current=temperature_2m,weather_code&timezone=auto';

    fetch(url)
        .then(function(res) { return res.json(); })
        .then(function(data) {
            if (!data || !data.current) return;
            var temp = Math.round(data.current.temperature_2m);
            var code = data.current.weather_code;
            var label = weatherLabel(code);

            // Local clock at the route's location
            var localTime = '';
            if (typeof data.utc_offset_seconds === 'number') {
                var local = new Date(Date.now() + data.utc_offset_seconds * 1000);
                var hh = ('0' + local.getUTCHours()).slice(-2);
                var mm = ('0' + local.getUTCMinutes()).slice(-2);
                localTime = ' · ' + hh + ':' + mm + ' local';
            }

            if (chip) {
                chip.textContent = label + ' · ' + temp + '°C' + localTime;
                chip.classList.add('visible');
            }

            // If it's genuinely raining there and no ambience is chosen, match it
            var raining = (code >= 51 && code <= 67) || (code >= 80 && code <= 82) || code >= 95;
            if (raining && typeof currentAmbient !== 'undefined' && currentAmbient === 'none') {
                playAmbient('rain');
                showDriveToast('Raining in ' + route.name + ' right now');
            }
        })
        .catch(function() { /* weather is a garnish - fail silently */ });
}

function showDriveToast(text) {
    var toast = document.createElement('div');
    toast.className = 'drive-toast';
    toast.textContent = text;
    document.body.appendChild(toast);
    requestAnimationFrame(function() { toast.classList.add('show'); });
    setTimeout(function() {
        toast.classList.remove('show');
        setTimeout(function() { toast.remove(); }, 400);
    }, 2600);
}

function driveLoop() {
    if (!isDriving) return;

    var now = performance.now();
    var dt = Math.min((now - lastFrameTime) / 1000, 0.1);
    lastFrameTime = now;

    // Calculate elapsed time in seconds (excluding paused time)
    var elapsedSeconds = Math.floor((Date.now() - tripStartTime - totalPausedTime) / 1000);
    var elapsedMinutes = elapsedSeconds / 60;
    
    // Determine session target duration (in minutes)
    var targetMinutes = 0;
    if (focusGoalActive && focusGoalMinutes > 0) {
        // User set a goal
        targetMinutes = focusGoalMinutes;
    } else {
        // No goal - use route duration
        targetMinutes = selectedRoute ? selectedRoute.duration : 10;
    }
    
    // AUTO-END: Check if session should end
    if (elapsedMinutes >= targetMinutes) {
        autoEndSession(targetMinutes);
        return;
    }
    
    // Update goal progress bar
    // (handled directly in the UI update section below)

// --- PHYSICS ENGINE V7.3 (Smooth Country Roads) ---

    // 1. CONFIGURATION
    var speedLimit = currentSpeedLimit;
    
    if (!usesMPH() && speedLimit <= 200) {
        speedLimit = kphToMph(snapKph(mphToKph(speedLimit)));
    }
    
    var roadMaxSpeed = speedLimit;
    
    // Caps
    if (speedLimit > 200) roadMaxSpeed = 130; 
    else if (speedLimit < 10) roadMaxSpeed = 10; 

    // 2. SCAN AHEAD (Wider Look-Ahead for smoother detection)
    var scanRange = Math.floor(Math.max(35, currentSpeed * 2.0)); // Scan further ahead
    var maxCurvature = 0;
    var distToTurn = 999;
    var curvatureSum = 0;
    var curvatureCount = 0;
    
    if (pathCoords.length > scanRange + 8) {
        var idx = Math.floor(pathIndex);
        
        // Use wider sampling intervals to smooth out minor road wobbles
        for (var i = 3; i < scanRange; i += 4) {
            var p1 = Math.min(idx + i, pathCoords.length - 1);
            var p2 = Math.min(idx + i + 4, pathCoords.length - 1);
            var p3 = Math.min(idx + i + 8, pathCoords.length - 1);

            var b1 = getBearing(pathCoords[p1], pathCoords[p2]);
            var b2 = getBearing(pathCoords[p2], pathCoords[p3]);
            
            var diff = Math.abs(b1 - b2);
            if (diff > 180) diff = 360 - diff;

            // Only count significant curves (> 8 degrees to filter noise)
            if (diff > 8) { 
                curvatureSum += diff;
                curvatureCount++;
                if (diff > maxCurvature) {
                    maxCurvature = diff;
                    distToTurn = i; 
                }
            }
        }
    }
    
    // Calculate average curvature for smoother behavior
    var avgCurvature = curvatureCount > 0 ? curvatureSum / curvatureCount : 0;

    // 3. DETERMINE CORNER SPEEDS (More generous for country roads)
    var cornerMaxSpeed = 999;
    
    // Use a combination of max and average curvature for smoother behavior
    var effectiveCurvature = maxCurvature * 0.7 + avgCurvature * 0.3;
    
    if (effectiveCurvature > 75) cornerMaxSpeed = 20;       // Sharp hairpin
    else if (effectiveCurvature > 55) cornerMaxSpeed = 35;  // Tight corner
    else if (effectiveCurvature > 40) cornerMaxSpeed = 45;  // Moderate curve
    else if (effectiveCurvature > 25) cornerMaxSpeed = 55;  // Gentle curve - allow up to 55
    else if (effectiveCurvature > 15) cornerMaxSpeed = 65;  // Very gentle curve
    // Below 15 degrees - no speed reduction needed

    // 4. SMOOTH TARGET SPEED (Hysteresis to prevent oscillation)
    var rawTargetSpeed = roadMaxSpeed;
    
    if (cornerMaxSpeed < roadMaxSpeed && distToTurn < scanRange * 0.8) {
        // Progressive braking based on distance to turn
        var urgency = 1 - (distToTurn / (scanRange * 0.8));
        urgency = Math.max(0, Math.min(1, urgency));
        
        // Blend between road max and corner max based on urgency
        rawTargetSpeed = roadMaxSpeed - (roadMaxSpeed - cornerMaxSpeed) * urgency * urgency;
    }
    
    rawTargetSpeed = Math.min(rawTargetSpeed, roadMaxSpeed);
    
    // Apply smoothing to target speed (prevents rapid changes)
    if (typeof smoothedTargetSpeed === 'undefined') smoothedTargetSpeed = currentSpeed;
    var smoothingFactor = 0.08; // Lower = smoother (less responsive but no jerky movement)
    smoothedTargetSpeed = smoothedTargetSpeed + (rawTargetSpeed - smoothedTargetSpeed) * smoothingFactor;
    var targetSpeed = smoothedTargetSpeed;

    // 5. PHYSICS INTEGRATION
    var speedDiff = targetSpeed - currentSpeed;
    var carAvatar = document.getElementById('car-avatar');

    // Wider deadzone to prevent micro-adjustments
    if (Math.abs(speedDiff) < 0.5) {
        currentSpeed = currentSpeed + (targetSpeed - currentSpeed) * 0.1; // Very gentle drift
        if (carAvatar) carAvatar.classList.remove('braking');
    } 
    else if (speedDiff > 0) {
        // --- ACCELERATION (Smoother ramp-up) ---
        var accelFactor = 0.18; 
        
        if (currentSpeed < 10) accelFactor = 0.35;      // Rolling start
        else if (currentSpeed < 30) accelFactor = 0.25; // City pace
        else accelFactor = 0.15;                        // Highway - gentler acceleration
        
        currentSpeed += speedDiff * accelFactor * dt;
        
        if (currentSpeed > targetSpeed) currentSpeed = targetSpeed;
        if (carAvatar) carAvatar.classList.remove('braking');
    } 
    else {
        // --- BRAKING (Gentler for smoother experience) ---
        
        var brakeFactor = 0.25; // Default: Very gentle slowdown
        
        if (speedDiff < -25) brakeFactor = 2.0;  // Emergency Only
        else if (speedDiff < -15) brakeFactor = 0.8; // Firm but smooth
        else if (speedDiff < -8) brakeFactor = 0.4;  // Moderate
        else brakeFactor = 0.25; // Gentle slowdown
        
        currentSpeed += speedDiff * brakeFactor * dt; 
        
        // Visuals: Only light up brake lights if we are actually pushing the pedal hard
        if (brakeFactor > 0.6 && carAvatar) carAvatar.classList.add('braking');
        else if (carAvatar) carAvatar.classList.remove('braking');
        
        if (currentSpeed < targetSpeed) currentSpeed = targetSpeed;
    }

    currentSpeed = Math.max(0, currentSpeed);

    // --- END PHYSICS V7.2 ---

    // Move along path
    if (pathCoords.length > 1) {
        var idx = Math.floor(pathIndex);
        var next = Math.min(idx + 1, pathCoords.length - 1);
        
        var segmentDist = getDistanceKm(pathCoords[idx], pathCoords[next]) * 1000;
        var speedMps = currentSpeed * 0.44704;
        var distThisFrame = speedMps * dt;
        var segmentProgress = segmentDist > 0 ? distThisFrame / segmentDist : 0;
        
        pathIndex += segmentProgress;

        // Handle end of route - loop back to start (route loops, but session has time limit)
        if (pathIndex >= pathCoords.length - 1) {
            pathIndex = 0;
        }

        // Interpolate position
        var currentIdx = Math.floor(pathIndex);
        var nextIdx = Math.min(currentIdx + 1, pathCoords.length - 1);
        var pct = pathIndex - currentIdx;
        var lng = pathCoords[currentIdx][0] + (pathCoords[nextIdx][0] - pathCoords[currentIdx][0]) * pct;
        var lat = pathCoords[currentIdx][1] + (pathCoords[nextIdx][1] - pathCoords[currentIdx][1]) * pct;
        // Update dynamic speed limit based on current position
        updateDynamicSpeedLimit(lng, lat);

        // Aim a few points ahead for a stable heading: bearings to the very
        // next point jump around at segment boundaries and on dense curves
        var lookIdx = Math.min(currentIdx + 6, pathCoords.length - 1);
        var targetBearing = getBearing([lng, lat], pathCoords[lookIdx]);

        if (map) {
            if (!camInitialized) {
                camBearing = targetBearing;
                camZoom = 18;
                camPitch = 60;
                camInitialized = true;
            }

            // Shortest-angle, frame-rate-independent bearing damping
            var bearingDelta = ((targetBearing - camBearing + 540) % 360) - 180;
            camBearing = (camBearing + bearingDelta * (1 - Math.pow(0.08, dt)) + 360) % 360;

            // Camera breathes with speed: pulls out and tilts a touch when fast
            var speedT = Math.min(currentSpeed / 130, 1);
            var camDamp = 1 - Math.pow(0.3, dt);
            camZoom += ((18.1 - speedT * 1.0) - camZoom) * camDamp;
            camPitch += ((60 + speedT * 3) - camPitch) * camDamp;

            // One camera move per frame - no easing animations fighting each other
            map.jumpTo({
                center: [lng, lat],
                bearing: camBearing,
                pitch: camPitch,
                zoom: camZoom
            });

            // Update route to show only the road AHEAD of the car. The cut
            // point is interpolated 18 m up the road so the line's tail
            // retreats continuously instead of vanishing segment by segment.
            if (map.getSource('route')) {
                var gapLeft = 18;
                var cutFrom = [lng, lat];
                var k = nextIdx;
                var lineStart = null;
                while (k < pathCoords.length) {
                    var segM = getDistanceKm(cutFrom, pathCoords[k]) * 1000;
                    if (segM >= gapLeft && segM > 0) {
                        var cutT = gapLeft / segM;
                        lineStart = [
                            cutFrom[0] + (pathCoords[k][0] - cutFrom[0]) * cutT,
                            cutFrom[1] + (pathCoords[k][1] - cutFrom[1]) * cutT
                        ];
                        break;
                    }
                    gapLeft -= segM;
                    cutFrom = pathCoords[k];
                    k++;
                }
                if (lineStart) {
                    var remainingCoords = pathCoords.slice(k);
                    remainingCoords.unshift(lineStart);
                    map.getSource('route').setData({
                        type: 'Feature',
                        geometry: { type: 'LineString', coordinates: remainingCoords }
                    });
                } else {
                    map.getSource('route').setData({ type: 'FeatureCollection', features: [] });
                }
            }
        }
    }

    // Update UI
    if (settings.speed) {
        var speedEl = document.getElementById('speed-value');
        if (speedEl) speedEl.textContent = Math.round(convertSpeed(currentSpeed));
    }

    var speedLimitEl = document.getElementById('speed-limit');
    if (speedLimitEl) {
        speedLimitEl.textContent = formatSpeedLimit(currentSpeedLimit, usesMPH());

    }

    // Update session time display
    var mins = Math.floor(elapsedSeconds / 60);
    var secs = elapsedSeconds % 60;
    var timeEl = document.getElementById('time-value');
    if (timeEl) timeEl.textContent = mins + ':' + (secs < 10 ? '0' : '') + secs;

    // Update goal bar - show progress toward target
    var goalText = document.getElementById('goal-text');
    var goalBar = document.getElementById('focus-goal-bar');
    var goalProgress = document.getElementById('goal-progress');
    
    if (goalBar) {
        goalBar.classList.add('active');
        var progressPercent = Math.min((elapsedMinutes / targetMinutes) * 100, 100);
        if (goalProgress) goalProgress.style.width = progressPercent + '%';
        
        var targetMins = Math.floor(targetMinutes);
        var targetSecs = Math.round((targetMinutes - targetMins) * 60);
        var targetStr = targetMins + ':' + (targetSecs < 10 ? '0' : '') + targetSecs;
        
        if (goalText) {
            if (focusGoalActive) {
                goalText.textContent = 'Goal: ' + mins + ':' + (secs < 10 ? '0' : '') + secs + ' / ' + targetStr;
            } else {
                goalText.textContent = 'Route: ' + mins + ':' + (secs < 10 ? '0' : '') + secs + ' / ' + targetStr;
            }
        }
    }

    // Session milestone toasts
    if (targetMinutes > 0) {
        var sessionT = elapsedMinutes / targetMinutes;
        if (!sessionMilestones.half && sessionT >= 0.5 && sessionT < 0.85) {
            sessionMilestones.half = true;
            showDriveToast('Halfway there');
        }
        if (!sessionMilestones.final && sessionT >= 0.9) {
            sessionMilestones.final = true;
            showDriveToast('Final stretch');
        }
    }

    // Update distance
    var progress = pathCoords.length > 1 ? pathIndex / (pathCoords.length - 1) : 0;
    var distEl = document.getElementById('dist-value');
    if (distEl) distEl.textContent = convertDistance(progress * totalDistance).toFixed(1);

    updateAudio(currentSpeed);

    animationId = requestAnimationFrame(driveLoop);
}

// =============================================
// AUTO-END SESSION
// =============================================
function autoEndSession(targetMinutes) {
    isDriving = false;

    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }

    stopAudio();
    stopAmbientSound();
    
    // Credits = target minutes (floor)
    var creditsEarned = Math.floor(targetMinutes);
    sessionCreditsEarned = creditsEarned;
    
    // Add credits to user account
    if (typeof addCredits === 'function') {
        addCredits(creditsEarned);
    }
    
    // Prepare stats
    var sessionDistanceDisplay = parseFloat(document.getElementById('dist-value')?.textContent || '0');
    var sessionDistance = usesMPH() ? sessionDistanceDisplay : kphToMph(sessionDistanceDisplay);
    
    // --- FIX: Save to Local Storage immediately (Unconditionally) ---
    saveWeeklyStats(targetMinutes * 60, sessionDistance);
    addCarMileage(sessionDistance);

    // Update home stats immediately after saving
    updateHomeStats();

    // Save session stats to Cloud
    if (typeof userData !== 'undefined') {
        userData.totalDriveTime = (userData.totalDriveTime || 0) + (targetMinutes * 60);
        userData.totalDistance = (userData.totalDistance || 0) + sessionDistance;
        
        if (typeof updateDriveTime === 'function') {
            updateDriveTime(targetMinutes * 60);
        }
    }
    
    // Update streak
    if (typeof updateStreakFirebase === 'function') {
        updateStreakFirebase();
    }
    
    var btn = document.getElementById('btn-drive');
    if (btn) {
        btn.textContent = 'Start Focus';
        btn.classList.remove('parked');
    }
    
    var pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) pauseBtn.classList.remove('visible');
    
    currentSpeed = 0;
    var speedEl = document.getElementById('speed-value');
    if (speedEl) speedEl.textContent = '0';
    
    resetGoal();
    resetPauseState();
    
    // Clean up map layers
    if (map) {
        try {
            if (map.getLayer('route')) map.removeLayer('route');
            if (map.getLayer('route-glow')) map.removeLayer('route-glow');
            if (map.getSource('route')) map.removeSource('route');
        } catch(e) {}
    }
    
    // Show completion summary
    showSessionSummary();
}

// =============================================
// UTILITY FUNCTIONS
// =============================================
function getBearing(start, end) {
    var dLon = (end[0] - start[0]) * Math.PI / 180;
    var lat1 = start[1] * Math.PI / 180;
    var lat2 = end[1] * Math.PI / 180;
    var y = Math.sin(dLon) * Math.cos(lat2);
    var x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

function getDistanceKm(p1, p2) {
    var R = 6371;
    var dLat = (p2[1] - p1[1]) * Math.PI / 180;
    var dLon = (p2[0] - p1[0]) * Math.PI / 180;
    var a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(p1[1] * Math.PI / 180) * Math.cos(p2[1] * Math.PI / 180) *
            Math.sin(dLon/2) * Math.sin(dLon/2);
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
}

// =============================================
// UNIT CONVERSION HELPERS
// =============================================
function usesMPH() {
    if (!selectedCountry) return true;
    return selectedCountry.id === 'uk' || selectedCountry.id === 'usa';
}

function convertSpeed(mph) {
    return usesMPH() ? mph : mph * 1.60934;
}

function convertDistance(miles) {
    return usesMPH() ? miles : miles * 1.60934;
}

function getSpeedUnit() {
    return usesMPH() ? 'MPH' : 'KPH';
}

function getDistanceUnit() {
    return usesMPH() ? 'Miles' : 'KM';
}

// --- Speed-limit display helpers (snap KPH to sign-friendly values) ---
function mphToKph(mph) {
    return mph * 1.60934;
}

function kphToMph(kph) {
    return kph / 1.60934;
}

function snapKph(kph) {
    return Math.round(kph / 10) * 10; // 64 -> 60, 113 -> 110, 129 -> 130
}

function formatSpeedLimit(limitMph, isMphMode) {
    if (limitMph > 200) return '∞';
    if (isMphMode) return String(Math.round(limitMph));
    return String(snapKph(mphToKph(limitMph)));
}


// =============================================
// SETTINGS
// =============================================
function openSettings() {
    var overlay = document.getElementById('settings-overlay');
    if (overlay) overlay.classList.add('show');
}

function closeSettings(e) {
    if (!e || e.target.id === 'settings-overlay') {
        var overlay = document.getElementById('settings-overlay');
        if (overlay) overlay.classList.remove('show');
    }
}

function toggleSetting(key) {
    if (key === 'tyre') {
        settings.tyreSound = !settings.tyreSound;
        var toggle = document.getElementById('toggle-tyre');
        if (toggle) toggle.classList.toggle('on', settings.tyreSound);
        if (!settings.tyreSound) stopAudio();
    } else {
        settings[key] = !settings[key];
        var toggle = document.getElementById('toggle-' + key);
        if (toggle) toggle.classList.toggle('on', settings[key]);
    }
}

// =============================================
// KEYBOARD SHORTCUTS
// =============================================
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        closeSettings();
    }
    
    var driveScreen = document.getElementById('screen-drive');
    if (e.key === ' ' && driveScreen && driveScreen.classList.contains('active')) {
        e.preventDefault();
        toggleDrive();
    }
});

// =============================================
// FOCUS GOAL FUNCTIONS
// =============================================
function openGoalModal() {
    var modal = document.getElementById('goal-modal');
    if (modal) modal.classList.add('active');
}

function closeGoalModal(event) {
    if (event && event.target !== event.currentTarget) return;
    var modal = document.getElementById('goal-modal');
    if (modal) modal.classList.remove('active');
}

function selectGoal(minutes) {
    focusGoalMinutes = minutes;
    
    document.querySelectorAll('.goal-option').forEach(function(btn) {
        btn.classList.remove('active');
    });
    if (event && event.target) {
        event.target.classList.add('active');
    }
    
    var customInput = document.getElementById('custom-goal-input');
    if (customInput) customInput.value = '';
}

function skipGoal() {
    // Use actual Mapbox duration if available, otherwise fallback to hardcoded
    var routeDuration = actualRouteDuration > 0 ? actualRouteDuration : (selectedRoute ? selectedRoute.duration : 10);
    focusGoalMinutes = routeDuration;
    focusGoalActive = true;
    goalStartTime = Date.now();
    
    closeGoalModal();
    
    // Show progress bar
    var goalBar = document.getElementById('focus-goal-bar');
    if (goalBar) goalBar.classList.add('active');
    
    // Reset progress bar
    var goalProgress = document.getElementById('goal-progress');
    if (goalProgress) {
        goalProgress.style.width = '0%';
    }
    
    // Update the text to show session time with route duration
    var goalText = document.getElementById('goal-text');
    if (goalText) goalText.textContent = 'Goal: 0:00 / ' + routeDuration + ':00';
    
    startDriving();
}

function startWithGoal() {
    var customInput = document.getElementById('custom-goal-input');
    if (customInput && customInput.value && parseInt(customInput.value) >= 1) {
        focusGoalMinutes = parseInt(customInput.value);
    }
    
    if (focusGoalMinutes > 0) {
        focusGoalActive = true;
        goalStartTime = Date.now();
        
        var routeMinutes = selectedRoute ? selectedRoute.duration : 0;
        if (routeMinutes > 0 && focusGoalMinutes > routeMinutes) {
            settings.loop = true;
            var loopToggle = document.getElementById('toggle-loop');
            if (loopToggle) loopToggle.classList.add('on');
            showLoopNotification(routeMinutes, focusGoalMinutes);
        }
        
        var goalBar = document.getElementById('focus-goal-bar');
        if (goalBar) goalBar.classList.add('active');
        updateGoalProgress();
    }
    
    closeGoalModal();
    startDriving();
}

function updateGoalProgress() {
    if (!focusGoalActive || focusGoalMinutes <= 0) return;
    
    var elapsed = Date.now() - goalStartTime;
    var elapsedMinutes = elapsed / 60000;
    var progress = Math.min((elapsedMinutes / focusGoalMinutes) * 100, 100);
    
    var progressBar = document.getElementById('goal-progress');
    if (progressBar) progressBar.style.width = progress + '%';
    
    var elapsedFormatted = formatTime(elapsed);
    var goalText = document.getElementById('goal-text');
    if (goalText) goalText.textContent = 'Goal: ' + elapsedFormatted + ' / ' + focusGoalMinutes + ':00';
    
    if (progress >= 100) {
        goalComplete();
    }
}

function formatTime(ms) {
    var totalSeconds = Math.floor(ms / 1000);
    var minutes = Math.floor(totalSeconds / 60);
    var seconds = totalSeconds % 60;
    return minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
}

function goalComplete() {
    focusGoalActive = false;
    
    var goalBar = document.getElementById('focus-goal-bar');
    if (goalBar) goalBar.classList.add('complete');
    
    // Calculate bonus credits (1 credit per 5 minutes of goal)
    var bonusCredits = Math.max(1, Math.floor(focusGoalMinutes / 5));
    sessionCreditsEarned += bonusCredits;
    if (typeof addCredits === 'function') {
        addCredits(bonusCredits);
    }
    
    // Stop the driving
    isDriving = false;
    
    var btn = document.getElementById('btn-drive');
    if (btn) {
        btn.textContent = 'Start Focus';
        btn.classList.remove('parked');
    }
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    
    // STOP ALL AUDIO
    stopAudio();
    stopAmbientSound();
    
    if (tyreGain && audioCtx) {
        tyreGain.gain.setValueAtTime(0, audioCtx.currentTime);
    }
    
    var pauseBtn = document.getElementById('btn-pause');
    if (pauseBtn) pauseBtn.classList.remove('visible');
    
        // Clean up map layers
    if (map) {
        try {
            if (map.getLayer('route')) map.removeLayer('route');
            if (map.getLayer('route-glow')) map.removeLayer('route-glow');
            if (map.getSource('route')) map.removeSource('route');
        } catch(e) {}
        
        // Reset map view
        map.jumpTo({ bearing: 0, pitch: 0 });
        map.flyTo({ 
            center: [10, 50], 
            zoom: 3.5, 
            pitch: 0, 
            bearing: 0,
            duration: 2000,
            essential: true
        });
    }
        
    // *** SAVE STATS ***
    // *** SAVE STATS ***
    var distEl = document.getElementById('dist-value');
    var sessionDistance = distEl ?  parseFloat(distEl.textContent) || 0 : 0;
    var elapsedSeconds = focusGoalMinutes * 60; // Use goal time as elapsed time

    // Save to both localStorage AND Firebase
    saveWeeklyStats(elapsedSeconds, sessionDistance);
    
    // Update streak
    if (typeof updateStreakFirebase === 'function') {
        updateStreakFirebase();
    }
    
    // Update goal complete modal stats
    var completeTime = document.getElementById('complete-time');
    var completeDist = document.getElementById('complete-distance');
    var completeCredits = document.getElementById('complete-credits');
    
    if (completeTime) completeTime.textContent = focusGoalMinutes + ':00';
    if (completeDist && distEl) completeDist.textContent = distEl.textContent;
    if (completeCredits) completeCredits.textContent = '+' + bonusCredits;
    
    // Show goal complete modal
    var modal = document.getElementById('goal-complete-modal');
    if (modal) modal.classList.add('active');
    
    // Reset goal bar
    if (goalBar) goalBar.classList.remove('active');
    var goalProgress = document.getElementById('goal-progress');
    if (goalProgress) goalProgress.style.width = '0%';

    // Reset goal bar
    var goalBar = document.getElementById('focus-goal-bar');
    var goalProgress = document.getElementById('goal-progress');
    if (goalBar) goalBar.classList.remove('active', 'complete');
    if (goalProgress) {
        goalProgress.style.width = '0%';
        goalProgress.style.background = ''; // Reset to default gradient
    }
}

function closeGoalComplete() {
    var modal = document.getElementById('goal-complete-modal');
    if (modal) modal.classList.remove('active');
    
    var goalBar = document.getElementById('focus-goal-bar');
    var goalProgress = document.getElementById('goal-progress');
    if (goalBar) goalBar.classList.remove('complete', 'active');
    if (goalProgress) goalProgress.style.width = '0%';
    
    // Reset goal
    focusGoalMinutes = 0;
    goalStartTime = null;
    
    // Go back to countries screen
    showScreen('screen-countries');
    
    // Reset map view properly
    if (map) {
        map.jumpTo({ bearing: 0, pitch: 0 });
        map.flyTo({ 
            center: [10, 50], 
            zoom: 3.5, 
            pitch: 0, 
            bearing: 0,
            duration: 2500,
            essential: true
        });
    }
    
    // Update home stats
    if (typeof updateHomeStats === 'function') {
        updateHomeStats();
    }
}

function showLoopNotification(routeMinutes, goalMinutes) {
    var notification = document.createElement('div');
    notification.className = 'loop-notification';
    notification.innerHTML = '<div class="loop-notification-icon">🔄</div>' +
        '<div class="loop-notification-text">' +
            '<strong>Loop Mode Enabled</strong>' +
            '<span>Route is ' + routeMinutes + 'min, goal is ' + goalMinutes + 'min. Route will loop automatically.</span>' +
        '</div>';
    document.body.appendChild(notification);
    
    setTimeout(function() { notification.classList.add('show'); }, 100);
    setTimeout(function() {
        notification.classList.remove('show');
        setTimeout(function() { notification.remove(); }, 300);
    }, 4000);
}

function showLoopRewardNotification(reward) {
    var notification = document.createElement('div');
    notification.className = 'credit-notification';
    notification.innerHTML = 'Loop Complete! +' + reward + ' pending';
    document.body.appendChild(notification);
    
    setTimeout(function() { notification.classList.add('show'); }, 100);
    setTimeout(function() {
        notification.classList.remove('show');
        setTimeout(function() { notification.remove(); }, 300);
    }, 2000);
}

function resetGoal() {
    focusGoalMinutes = 0;
    focusGoalActive = false;
    goalStartTime = null;
    var goalBar = document.getElementById('focus-goal-bar');
    var goalProgress = document.getElementById('goal-progress');
    if (goalBar) goalBar.classList.remove('active', 'complete');
    if (goalProgress) goalProgress.style.width = '0%';
}

// =============================================
// SEATBELT ANIMATION
// =============================================
function showSeatbeltAnimation() {
    var overlay = document.getElementById('seatbelt-overlay');
    if (!overlay) {
        openGoalModal();
        return;
    }
    
    // Reset UI first
    resetSeatbeltUI();
    
    overlay.classList.add('active');
    overlay.classList.remove('fade-out', 'success');
}

function buckleSeatbelt() {
    var overlay = document.getElementById('seatbelt-overlay');
    var btn = document.getElementById('seatbelt-btn');
    var icon = document.getElementById('seatbelt-icon');
    var title = document.getElementById('seatbelt-title');
    var subtitle = document.getElementById('seatbelt-subtitle');
    
    playBuckleSound();
    
    if (btn) {
        btn.classList.add('clicked');
        btn.innerHTML = 'Buckled';
        btn.style.background = '#4caf50';
    }
    if (icon) {
        icon.classList.add('buckled');
        // Change SVG colors directly
        var circles = icon.querySelectorAll('circle');
        var paths = icon.querySelectorAll('path');
        circles.forEach(function(c) { c.setAttribute('fill', '#4caf50'); });
        paths.forEach(function(p) { 
            if (p.getAttribute('fill') === '#e91e63') {
                p.setAttribute('fill', '#4caf50');
            }
            if (p.getAttribute('stroke') === '#e91e63') {
                p.setAttribute('stroke', '#4caf50');
            }
        });
    }
    if (title) {
        title.textContent = 'Buckled Up!';
        title.style.color = '#4caf50';
    }
    if (subtitle) {
        subtitle.textContent = 'Ready to drive safely';
    }
    
    setTimeout(function() {
        if (overlay) overlay.classList.add('fade-out');
        
        setTimeout(function() {
            if (overlay) overlay.classList.remove('active', 'fade-out');
            // Reset for next time
            resetSeatbeltUI();
            openGoalModal();
        }, 500);
    }, 1500);
}

function resetSeatbeltUI() {
    var icon = document.getElementById('seatbelt-icon');
    var btn = document.getElementById('seatbelt-btn');
    var title = document.getElementById('seatbelt-title');
    var subtitle = document.getElementById('seatbelt-subtitle');
    
    if (icon) {
        icon.classList.remove('buckled');
        var circles = icon.querySelectorAll('circle');
        var paths = icon.querySelectorAll('path');
        circles.forEach(function(c) { c.setAttribute('fill', '#e91e63'); });
        paths.forEach(function(p) { 
            if (p.getAttribute('fill') === '#4caf50') {
                p.setAttribute('fill', '#e91e63');
            }
            if (p.getAttribute('stroke') === '#4caf50') {
                p.setAttribute('stroke', '#e91e63');
            }
        });
    }
    if (btn) {
        btn.classList.remove('clicked');
        btn.innerHTML = 'Click to Buckle';
        btn.style.background = '';
    }
    if (title) {
        title.textContent = 'Fasten Your Seatbelt';
        title.style.color = '';
    }
    if (subtitle) {
        subtitle.textContent = 'Click to buckle up before driving';
    }
}

function playBuckleSound() {
    try {
        var ctx = new (window.AudioContext || window.webkitAudioContext)();
        playDing(ctx, 880, 0);
        playDing(ctx, 659, 0.15);
    } catch (e) {}
}

function playDing(audioCtx, frequency, delay) {
    var oscillator = audioCtx.createOscillator();
    var gainNode = audioCtx.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioCtx.destination);
    
    oscillator.frequency.value = frequency;
    oscillator.type = 'sine';
    
    var startTime = audioCtx.currentTime + delay;
    
    gainNode.gain.setValueAtTime(0, startTime);
    gainNode.gain.linearRampToValueAtTime(0.4, startTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + 0.8);
    
    oscillator.start(startTime);
    oscillator.stop(startTime + 0.8);
}

// =============================================
// REPLACEMENT #1: showSessionSummary
// Delete old one and paste this:
// =============================================

function showSessionSummary() {
    var modal = document.getElementById('session-summary-modal');
    if (!modal) return;
    
    if (map) {
        // Immediately reset bearing and pitch
        map.jumpTo({ bearing: 0, pitch: 0 });
        
        map.flyTo({ 
            center: [10, 50], 
            zoom: 3.5, 
            pitch: 0, 
            bearing: 0,
            duration: 2000,
            essential: true,
            easing: function(t) {
                return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            }
        });
    }
    
    var timeEl = document.getElementById('time-value');
    var distEl = document.getElementById('dist-value');
    var timeValue = timeEl ? timeEl.textContent : '0:00';
    var distValue = distEl ? distEl.textContent : '0.0';
    var routeName = selectedRoute ? selectedRoute.name : 'Unknown Route';
    
    // Calculate progress toward target
    var progress = 100; // Default to 100% if auto-ended
    if (focusGoalActive && focusGoalMinutes > 0) {
        // Had a goal
        progress = 100;
    } else if (selectedRoute && selectedRoute.duration > 0) {
        // No goal - progress based on route duration
        progress = 100;
    }
    
    var routeNameEl = document.getElementById('summary-route-name');
    var summaryTimeEl = document.getElementById('summary-time');
    var summaryDistEl = document.getElementById('summary-distance');
    var summaryCreditsEl = document.getElementById('summary-credits');
    var progressPercentEl = document.getElementById('summary-progress-percent');
    
    if (routeNameEl) routeNameEl.textContent = routeName;
    if (summaryTimeEl) summaryTimeEl.textContent = timeValue;
    if (summaryDistEl) summaryDistEl.textContent = distValue;
    if (summaryCreditsEl) summaryCreditsEl.textContent = '+' + sessionCreditsEarned;
    if (progressPercentEl) progressPercentEl.textContent = Math.round(progress) + '%';
    
    modal.classList.add('active');
    
    setTimeout(function() {
        var progressFill = document.getElementById('summary-progress-fill');
        if (progressFill) progressFill.style.width = progress + '%';
    }, 300);
    
    setTimeout(function() {
        var creditsEl = document.getElementById('summary-credits');
        if (creditsEl) creditsEl.classList.add('credits-earned');
    }, 500);
}


// updateHomeStats is defined later in the file (around line 2625)






function closeSummaryAndGoToRoutes() {
    var modal = document.getElementById('session-summary-modal');
    if (modal) modal.classList.remove('active');
    
    var progressFill = document.getElementById('summary-progress-fill');
    var summaryCredits = document.getElementById('summary-credits');
    if (progressFill) progressFill.style.width = '0%';
    if (summaryCredits) summaryCredits.classList.remove('credits-earned');
    
    sessionCreditsEarned = 0;
    
    showScreen('screen-countries');
    updateHomeStats();
    
    if (map) {
        map.jumpTo({ bearing: 0, pitch: 0 });
        map.flyTo({ 
            center: [10, 50], 
            zoom: 3.5, 
            pitch: 0, 
            bearing: 0,
            duration: 2500,
            essential: true,
            easing: function(t) {
                return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
            }
        });
    }
}

// =============================================
// CAR SHOP
// =============================================
// Builds a rear-view car SVG (the camera looks at the back of the car on the map).
// o: bodyW/bodyY/bodyH/bodyRx, cabinW/cabinY/cabinH/cabinRx,
//    lights ('twin'|'bar'|'round'|'vert'), spoiler, rails, tailgate, exhaust (0-4), glow, chrome
function buildCarSvg(id, color, dark, o) {
    var g = 'carGrad-' + id;
    var bl = 50 - o.bodyW / 2, bt = o.bodyY, bw = o.bodyW, bh = o.bodyH;
    var cl = 50 - o.cabinW / 2, ct = o.cabinY, cw = o.cabinW, ch = o.cabinH;
    var s = '<svg viewBox="0 0 100 70" xmlns="http://www.w3.org/2000/svg">';
    s += '<defs><linearGradient id="' + g + '" x1="0" y1="0" x2="0" y2="1">' +
         '<stop offset="0" stop-color="' + color + '"/>' +
         '<stop offset="1" stop-color="' + dark + '"/></linearGradient></defs>';
    // ground shadow + wheels (drawn first, body overlaps them)
    s += '<ellipse cx="50" cy="64" rx="' + (bw / 2 + 3) + '" ry="3.5" fill="rgba(0,0,0,0.45)"/>';
    var wy = bt + bh - 10;
    s += '<rect x="' + (bl - 2) + '" y="' + wy + '" width="9" height="' + (63 - wy) + '" rx="3.5" fill="#131316"/>';
    s += '<rect x="' + (bl + bw - 7) + '" y="' + wy + '" width="9" height="' + (63 - wy) + '" rx="3.5" fill="#131316"/>';
    // spoiler (behind body)
    if (o.spoiler) {
        s += '<rect x="' + (bl + 14) + '" y="' + (bt - 4) + '" width="3" height="7" fill="' + dark + '"/>';
        s += '<rect x="' + (bl + bw - 17) + '" y="' + (bt - 4) + '" width="3" height="7" fill="' + dark + '"/>';
        s += '<rect x="' + (bl + 8) + '" y="' + (bt - 9) + '" width="' + (bw - 16) + '" height="5" rx="2.5" fill="' + dark + '"/>';
    }
    // roof rails (SUV)
    if (o.rails) {
        s += '<rect x="' + (cl + 3) + '" y="' + (ct - 3) + '" width="' + (cw - 6) + '" height="3" rx="1.5" fill="' + dark + '"/>';
    }
    // cabin + rear window + mirrors
    s += '<rect x="' + cl + '" y="' + ct + '" width="' + cw + '" height="' + ch + '" rx="' + o.cabinRx + '" fill="url(#' + g + ')"/>';
    s += '<rect x="' + (cl + 4) + '" y="' + (ct + 3) + '" width="' + (cw - 8) + '" height="' + (ch - 7) + '" rx="' + Math.max(o.cabinRx - 3, 2) + '" fill="rgba(125,180,235,0.28)"/>';
    s += '<rect x="' + (cl - 7) + '" y="' + (ct + ch - 10) + '" width="7" height="5" rx="2" fill="' + dark + '"/>';
    s += '<rect x="' + (cl + cw) + '" y="' + (ct + ch - 10) + '" width="7" height="5" rx="2" fill="' + dark + '"/>';
    // body
    s += '<rect x="' + bl + '" y="' + bt + '" width="' + bw + '" height="' + bh + '" rx="' + o.bodyRx + '" fill="url(#' + g + ')"/>';
    // tailgate panel (pickup)
    if (o.tailgate) {
        s += '<rect x="' + (bl + 6) + '" y="' + (bt + 3) + '" width="' + (bw - 12) + '" height="12" rx="3" fill="rgba(0,0,0,0.25)"/>';
    }
    // tail lights
    var lightFill = o.glow ? '#ff5c8a' : '#ff2d55';
    if (o.lights === 'twin') {
        s += '<rect x="' + (bl + 5) + '" y="' + (bt + 5) + '" width="13" height="7" rx="2.5" fill="' + lightFill + '" class="tail-light"/>';
        s += '<rect x="' + (bl + bw - 18) + '" y="' + (bt + 5) + '" width="13" height="7" rx="2.5" fill="' + lightFill + '" class="tail-light"/>';
    } else if (o.lights === 'bar') {
        s += '<rect x="' + (bl + 6) + '" y="' + (bt + 4.5) + '" width="' + (bw - 12) + '" height="4.5" rx="2.2" fill="' + lightFill + '" class="tail-light"/>';
    } else if (o.lights === 'round') {
        s += '<circle cx="' + (bl + 10) + '" cy="' + (bt + 9) + '" r="4.5" fill="#ff3b30" class="tail-light"/>';
        s += '<circle cx="' + (bl + bw - 10) + '" cy="' + (bt + 9) + '" r="4.5" fill="#ff3b30" class="tail-light"/>';
    } else if (o.lights === 'vert') {
        s += '<rect x="' + (bl + 4) + '" y="' + (bt + 4) + '" width="5.5" height="13" rx="2.5" fill="' + lightFill + '" class="tail-light"/>';
        s += '<rect x="' + (bl + bw - 9.5) + '" y="' + (bt + 4) + '" width="5.5" height="13" rx="2.5" fill="' + lightFill + '" class="tail-light"/>';
    }
    // bumper + number plate
    s += '<rect x="' + (bl + 3) + '" y="' + (bt + bh - 8) + '" width="' + (bw - 6) + '" height="7" rx="3.5" fill="' + (o.chrome ? '#b8bec8' : dark) + '"/>';
    s += '<rect x="41" y="' + (bt + bh - 17) + '" width="18" height="8" rx="1.5" fill="#f2f2f2" stroke="#8a8a8a" stroke-width="0.75"/>';
    // electric light strip
    if (o.glow) {
        s += '<rect x="' + (bl + 10) + '" y="' + (bt + bh - 11) + '" width="' + (bw - 20) + '" height="2" rx="1" fill="#00e5ff" opacity="0.9"/>';
    }
    // exhausts
    var exPos = { 1: [62], 2: [38, 62], 4: [34, 42, 58, 66] }[o.exhaust] || [];
    exPos.forEach(function(cx) {
        s += '<circle cx="' + cx + '" cy="' + (bt + bh - 1) + '" r="2.5" fill="#1a1a1a" stroke="#555" stroke-width="1"/>';
    });
    return s + '</svg>';
}

const CARS = [
    { id: 'sedan', name: 'Sedan', price: 0, color: '#e91e63', dark: '#8e1140', owned: true,
      tier: 'Starter', body: 'Saloon', cls: 'D', pi: 380, desc: 'The car you start with. Dependable, forgettable.',
      stats: { speed: 2, comfort: 4, style: 2 },
      shape: { bodyW: 68, bodyY: 30, bodyH: 28, bodyRx: 7, cabinW: 50, cabinY: 12, cabinH: 22, cabinRx: 9, lights: 'twin', exhaust: 1 } },
    { id: 'sports', name: 'Sports Car', price: 100, color: '#f44336', dark: '#8e1a12', owned: false,
      tier: 'Street', body: 'Coupe', cls: 'B', pi: 645, desc: 'Loud enough to feel fast at 30 mph.',
      stats: { speed: 4, comfort: 2, style: 4 },
      shape: { bodyW: 78, bodyY: 34, bodyH: 24, bodyRx: 6, cabinW: 54, cabinY: 20, cabinH: 18, cabinRx: 10, lights: 'bar', spoiler: true, exhaust: 2 } },
    { id: 'suv', name: 'SUV', price: 150, color: '#2196f3', dark: '#0d4e8c', owned: false,
      tier: 'Street', body: 'SUV', cls: 'C', pi: 470, desc: 'Tall, comfy, sees over the traffic.',
      stats: { speed: 3, comfort: 5, style: 3 },
      shape: { bodyW: 70, bodyY: 24, bodyH: 34, bodyRx: 7, cabinW: 58, cabinY: 7, cabinH: 21, cabinRx: 7, lights: 'vert', rails: true, exhaust: 1 } },
    { id: 'truck', name: 'Pickup Truck', price: 175, color: '#4caf50', dark: '#245d27', owned: false,
      tier: 'Rare', body: 'Pickup', cls: 'D', pi: 410, desc: 'Slow and steady, with room in the back.',
      stats: { speed: 2, comfort: 3, style: 3 },
      shape: { bodyW: 74, bodyY: 30, bodyH: 28, bodyRx: 5, cabinW: 48, cabinY: 8, cabinH: 26, cabinRx: 6, lights: 'vert', tailgate: true, exhaust: 1 } },
    { id: 'classic', name: 'Classic', price: 200, color: '#ffc107', dark: '#9c7000', owned: false,
      tier: 'Rare', body: 'Classic', cls: 'C', pi: 495, desc: 'All chrome and good manners.',
      stats: { speed: 2, comfort: 3, style: 5 },
      shape: { bodyW: 66, bodyY: 28, bodyH: 30, bodyRx: 12, cabinW: 46, cabinY: 10, cabinH: 22, cabinRx: 12, lights: 'round', chrome: true, exhaust: 1 } },
    { id: 'electric', name: 'Electric', price: 250, color: '#00bcd4', dark: '#00647a', owned: false,
      tier: 'Epic', body: 'EV', cls: 'B', pi: 610, desc: 'Silent. The tyre sound is doing all the work.',
      stats: { speed: 4, comfort: 4, style: 4 },
      shape: { bodyW: 70, bodyY: 30, bodyH: 28, bodyRx: 10, cabinW: 54, cabinY: 12, cabinH: 22, cabinRx: 11, lights: 'bar', glow: true, exhaust: 0 } },
    { id: 'supercar', name: 'Supercar', price: 500, color: '#9c27b0', dark: '#4e1059', owned: false,
      tier: 'Legendary', body: 'Hypercar', cls: 'S', pi: 798, desc: 'Wildly impractical. Absolutely worth it.',
      stats: { speed: 5, comfort: 1, style: 5 },
      shape: { bodyW: 82, bodyY: 36, bodyH: 22, bodyRx: 6, cabinW: 50, cabinY: 22, cabinH: 18, cabinRx: 11, lights: 'bar', spoiler: true, exhaust: 4 } }
];

CARS.forEach(function(car) {
    car.svg = buildCarSvg(car.id, car.color, car.dark, car.shape);
});

function hexToRgba(hex, alpha) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + alpha + ')';
}

let selectedCar = 'sedan';
let ownedCars = ['sedan'];
let carMileage = {}; // miles driven per car id

function formatMileage(miles) {
    return (miles || 0).toFixed(1) + ' mi';
}

// Credit the session's distance to the car that drove it
function addCarMileage(miles) {
    if (!miles || miles <= 0) return;
    carMileage[selectedCar] = (carMileage[selectedCar] || 0) + miles;
    saveCarData();

    var homeMiles = document.getElementById('home-car-miles');
    if (homeMiles) homeMiles.textContent = formatMileage(carMileage[selectedCar]);
}

function loadCarData() {
    // First load from localStorage (immediate display)
    try {
        var saved = localStorage.getItem('drivefocus_cars');
        if (saved) {
            var data = JSON.parse(saved);
            ownedCars = data.owned || ['sedan'];
            selectedCar = data.selected || 'sedan';
            carMileage = data.miles || {};
        }
    } catch(e) {}
    
    updateCarAvatar();
    
    // Then override with Firebase data if logged in
    if (typeof currentUser !== 'undefined' && currentUser && ! isGuest && typeof db !== 'undefined') {
        db.collection('users').doc(currentUser.uid).get()
            .then(function(doc) {
                if (doc. exists) {
                    var data = doc.data();
                    if (data. ownedCars && data.ownedCars.length > 0) {
                        ownedCars = data. ownedCars;
                        console.log('Loaded owned cars from Firebase:', ownedCars);
                    }
                    if (data.selectedCar) {
                        selectedCar = data. selectedCar;
                        console.log('Loaded selected car from Firebase:', selectedCar);
                    }
                    if (data.carMileage) {
                        carMileage = data.carMileage;
                    }
                    // Sync back to localStorage
                    localStorage.setItem('drivefocus_cars', JSON.stringify({
                        owned: ownedCars,
                        selected: selectedCar,
                        miles: carMileage
                    }));
                    // Update avatar AFTER Firebase data loads
                    updateCarAvatar();
                }
            })
            .catch(function(err) {
                console.error('Error loading car data from Firebase:', err);
            });
    }
}

function saveCarData() {
    // Always save to localStorage (for offline/guest)
    try {
        localStorage.setItem('drivefocus_cars', JSON. stringify({
            owned: ownedCars,
            selected: selectedCar,
            miles: carMileage
        }));
    } catch(e) {}
    
    // Also save to Firebase if logged in
    if (typeof currentUser !== 'undefined' && currentUser && typeof db !== 'undefined') {
        db.collection('users').doc(currentUser.uid).update({
            ownedCars:  ownedCars,
            selectedCar: selectedCar,
            carMileage: carMileage
        }).catch(function(err) {
            console.error('Error saving car data to Firebase:', err);
        });
    }
}

// 'owned' = My Cars (collection + mileage), 'shop' = cars still for sale
let shopMode = 'owned';

function openCarShop(mode) {
    if (mode === 'owned' || mode === 'shop') shopMode = mode;

    var modal = document.getElementById('car-shop-modal');
    var grid = document.getElementById('car-shop-grid');
    if (!modal || !grid) return;

    var credits = (typeof userData !== 'undefined' && userData.credits) ? userData.credits : 0;
    var shopCredits = document.getElementById('shop-credits-display');
    if (shopCredits) shopCredits.textContent = credits;

    var tabOwned = document.getElementById('shop-tab-owned');
    var tabShop = document.getElementById('shop-tab-shop');
    if (tabOwned) tabOwned.classList.toggle('active', shopMode === 'owned');
    if (tabShop) tabShop.classList.toggle('active', shopMode === 'shop');

    grid.innerHTML = '';

    var carsToShow = CARS.filter(function(car) {
        var isOwned = ownedCars.includes(car.id);
        return shopMode === 'owned' ? isOwned : !isOwned;
    });

    if (carsToShow.length === 0) {
        grid.innerHTML = '<div class="shop-empty">You own the lot. Nothing left to buy.</div>';
        modal.classList.add('active');
        return;
    }

    carsToShow.forEach(function(car) {
        var isSelected = selectedCar === car.id;
        var userCredits = (typeof userData !== 'undefined' && userData.credits) ? userData.credits : 0;
        var canAfford = userCredits >= car.price;

        var cardClass = 'car-card';
        if (isSelected) cardClass += ' selected';
        if (shopMode === 'shop') cardClass += ' locked';

        var buttonHtml = '';
        var ribbonRight = '';
        if (shopMode === 'owned') {
            ribbonRight = formatMileage(carMileage[car.id]);
            buttonHtml = isSelected
                ? '<button class="car-btn selected">In Use</button>'
                : '<button class="car-btn select" onclick="selectCar(\'' + car.id + '\')">Select</button>';
        } else {
            ribbonRight = 'FC ' + car.price;
            if (canAfford) {
                buttonHtml = '<button class="car-btn buy" onclick="buyCar(\'' + car.id + '\')">Buy &ndash; FC ' + car.price + '</button>';
            } else {
                buttonHtml = '<button class="car-btn buy" disabled>Need FC ' + (car.price - userCredits) + '</button>';
            }
        }

        var statsHtml = ['speed', 'comfort', 'style'].map(function(key) {
            var pct = (car.stats[key] / 5) * 100;
            return '<div class="car-stat-row">' +
                '<span class="car-stat-name">' + key + '</span>' +
                '<div class="car-stat-track"><div class="car-stat-fill" style="width:' + pct + '%"></div></div>' +
                '<span class="car-stat-num">' + car.stats[key] + '.0</span>' +
            '</div>';
        }).join('');

        grid.innerHTML += '<div class="' + cardClass + '" data-car-id="' + car.id + '">' +
            '<div class="car-card-head">' +
                '<span class="car-name">' + car.name + '</span>' +
                '<span class="car-body">' + car.body + '</span>' +
            '</div>' +
            '<div class="car-preview">' + car.svg + '</div>' +
            '<div class="car-card-info">' +
                '<span class="car-class cls-' + car.cls.toLowerCase() + '"><b>' + car.cls + '</b></span>' +
                '<div class="car-stats">' + statsHtml + '</div>' +
            '</div>' +
            '<div class="car-ribbon tier-' + car.tier.toLowerCase() + '">' +
                '<span>' + car.tier + '</span><span>' + ribbonRight + '</span>' +
            '</div>' +
            '<div class="car-card-action">' + buttonHtml + '</div>' +
        '</div>';
    });

    modal.classList.add('active');
}

function closeCarShop() {
    var modal = document.getElementById('car-shop-modal');
    if (modal) modal.classList.remove('active');
}

function buyCar(carId) {
    var car = CARS.find(function(c) { return c.id === carId; });
    if (!car) return;
    
    var userCredits = (typeof userData !== 'undefined' && userData.credits) ? userData.credits : 0;
    if (userCredits < car.price) return;
    
    // Use secure purchase function if available
    if (typeof purchaseCarSecure === 'function' && typeof currentUser !== 'undefined' && currentUser) {
        purchaseCarSecure(carId, car.price)
            .then(function(result) {
                if (result.success) {
                    ownedCars.push(carId);
                    selectedCar = carId;
                    saveCarData();
                    updateCarAvatar();
                    openCarShop(); // Refresh the shop UI
                } else {
                    showPurchaseError(result.error || 'Purchase failed');
                }
            })
            .catch(function(err) {
                console.error('Purchase error:', err);
                showPurchaseError('Purchase failed. Please try again.');
            });
    } else {
        // Fallback for guests
        if (typeof addCredits === 'function') {
            addCredits(-car.price);
        } else if (typeof userData !== 'undefined') {
            userData.credits -= car.price;
        }
        
        ownedCars.push(carId);
        selectedCar = carId;
        
        saveCarData();
        updateCarAvatar();
        openCarShop();
    }
}

function selectCar(carId) {
    if (!ownedCars.includes(carId)) return;
    
    selectedCar = carId;
    saveCarData();
    updateCarAvatar();
    openCarShop();
}

function updateCarAvatar() {
    var car = CARS.find(function(c) { return c.id === selectedCar; });
    if (!car) return;

    var avatarEl = document.getElementById('car-avatar');
    if (avatarEl) {
        avatarEl.innerHTML = car.svg;
    }

    // Home screen "My Car" tile
    var homePreview = document.getElementById('home-car-preview');
    if (homePreview) homePreview.innerHTML = car.svg;
    var homeName = document.getElementById('home-car-name');
    if (homeName) homeName.textContent = car.name;
    var homeMiles = document.getElementById('home-car-miles');
    if (homeMiles) homeMiles.textContent = formatMileage(carMileage[car.id]);

    // Theme the app's accents (rev needle, drive button, focus bar) to the chosen car
    document.documentElement.style.setProperty('--car-accent', car.color);
    document.documentElement.style.setProperty('--car-accent-glow', hexToRgba(car.color, 0.4));
}

// =============================================
// PAUSE SYSTEM
// =============================================
let isPaused = false;
let pauseStartTime = 0;
let totalPausedTime = 0;
let pausePenaltyInterval = null;

function pauseDrive() {
    if (!isDriving || isPaused) return;
    
    isPaused = true;
    pauseStartTime = Date.now();
    
    if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
    }
    stopAudio();
        // Pause ambient sound
    if (ambientAudio) {
        ambientAudio.pause();
    }
    
    var modal = document.getElementById('pause-warning-modal');
    if (modal) modal.classList.add('active');
    updatePausePenalty();
    startPausePenaltyTimer();
}

function startPausePenaltyTimer() {
    pausePenaltyInterval = setInterval(updatePausePenalty, 1000);
}

function updatePausePenalty() {
    if (!isPaused) return;
    
    var pausedMs = Date.now() - pauseStartTime;
    var pausedMinutes = Math.floor(pausedMs / 60000);
    var pausedSeconds = Math.floor((pausedMs % 60000) / 1000);
    
    var timeDisplay = pausedMinutes + ':' + (pausedSeconds < 10 ? '0' : '') + pausedSeconds;
    var timeLost = document.getElementById('penalty-time-lost');
    if (timeLost) timeLost.textContent = timeDisplay;
    
    var creditsDisplay = document.getElementById('penalty-credits-display');
    if (creditsDisplay) creditsDisplay.textContent = '-' + pausedMinutes;
}

function closePauseWarning() {
    if (!isPaused) return;
    
    var pausedMs = Date.now() - pauseStartTime;
    var pausedMinutes = Math. floor(pausedMs / 60000);
    
    if (pausedMinutes > 0 && typeof userData !== 'undefined') {
        userData.credits = Math.max(0, (userData. credits || 0) - pausedMinutes);
        if (typeof updateCreditsDisplay === 'function') updateCreditsDisplay();
        sessionCreditsEarned = Math.max(0, sessionCreditsEarned - pausedMinutes);
        showPausePenaltyNotification(pausedMinutes);
        
        // ✅ Sync penalty to Firebase
        if (typeof currentUser !== 'undefined' && currentUser && ! isGuest && typeof db !== 'undefined') {
            db.collection('users').doc(currentUser.uid).update({
                credits: userData.credits
            });
        }
    }
    
    totalPausedTime += pausedMs;
    
    if (pausePenaltyInterval) {
        clearInterval(pausePenaltyInterval);
        pausePenaltyInterval = null;
    }
    
    var modal = document.getElementById('pause-warning-modal');
    if (modal) modal.classList.remove('active');
    
    isPaused = false;
    lastFrameTime = performance.now();
    initAudio();
    driveLoop();
    // Resume ambient sound
    if (ambientAudio && currentAmbient !== 'none') {
        ambientAudio.play().catch(function() {});
    }
}

function showPausePenaltyNotification(credits) {
    var notification = document.createElement('div');
    notification.className = 'penalty-notification';
    notification.innerHTML = '-' + credits + ' Credit' + (credits > 1 ? 's' : '') + ' (Paused ' + credits + ' min)';
    document.body.appendChild(notification);
    
    setTimeout(function() { notification.classList.add('show'); }, 100);
    setTimeout(function() {
        notification.classList.remove('show');
        setTimeout(function() { notification.remove(); }, 300);
    }, 3000);
}

function resetPauseState() {
    isPaused = false;
    pauseStartTime = 0;
    totalPausedTime = 0;
    if (pausePenaltyInterval) {
        clearInterval(pausePenaltyInterval);
        pausePenaltyInterval = null;
    }
}

// =============================================
// CREDIT SHOP - Stripe Integration
// =============================================
const CREDIT_PACKAGES = {
    small: { credits: 50, bonus: 0, price: '£0.99' },
    medium: { credits: 200, bonus: 0, price: '£2.99' },
    large: { credits: 500, bonus: 0, price: '£5.99' }
};

function openCreditShop() {
    var modal = document.getElementById('credit-shop-modal');
    if (modal) modal.classList.add('active');
}

function closeCreditShop() {
    var modal = document.getElementById('credit-shop-modal');
    if (modal) modal.classList.remove('active');
}

function buyCredits(packageId) {
    var pkg = CREDIT_PACKAGES[packageId];
    if (!pkg) return;
    
    if (typeof isGuest !== 'undefined' && isGuest) {
        showPurchaseError('Please create an account to purchase credits!');
        return;
    }
    
    if (typeof currentUser === 'undefined' || !currentUser) {
        showPurchaseError('Please log in to purchase credits!');
        return;
    }
    
    // Show loading state
    showPurchaseLoading();
    
    // Call Firebase Cloud Function
    fetch(CONFIG.FUNCTIONS_URL + '/createCheckoutSession', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            packageId: packageId,
            userId: currentUser.uid
        })
    })
    .then(function(response) { return response.json(); })
    .then(function(data) {
        hidePurchaseLoading();
        if (data.url) {
            window.location.href = data.url;
        } else if (data.error) {
            showPurchaseError(data.error);
        }
    })
    .catch(function(error) {
        hidePurchaseLoading();
        showPurchaseError('Payment failed. Please try again.');
        console.error('Checkout error:', error);
    });
}

function showPurchaseLoading() {
    var btn = event.target;
    if (btn) {
        btn.disabled = true;
        btn.dataset.originalText = btn.textContent;
        btn.textContent = 'Loading...';
    }
}

function hidePurchaseLoading() {
    var btns = document.querySelectorAll('.credit-package button');
    btns.forEach(function(btn) {
        if (btn.dataset.originalText) {
            btn.textContent = btn.dataset.originalText;
            btn.disabled = false;
        }
    });
}

function showPaymentLinkInstructions(packageId, pkg) {
    alert('To complete setup:\n\n' +
        '1. Go to Stripe Dashboard → Payment Links\n' +
        '2. Create a link for: ' + pkg.credits + ' credits at ' + pkg.price + '\n' +
        '3. Add it to config.js PAYMENT_LINKS\n\n' +
        'See console for more details!');
}

function showPurchaseError(message) {
    var notification = document.createElement('div');
    notification.className = 'penalty-notification';
    notification.innerHTML = message;
    document.body.appendChild(notification);
    
    setTimeout(function() { notification.classList.add('show'); }, 100);
    setTimeout(function() {
        notification.classList.remove('show');
        setTimeout(function() { notification.remove(); }, 300);
    }, 3000);
}

// =============================================
// DONATION SYSTEM
// =============================================
function setDonation(amount) {
    var input = document.getElementById('donation-amount');
    if (input) input.value = amount;
    
    document.querySelectorAll('.donation-preset').forEach(function(btn) {
        btn.classList.remove('active');
        if (btn.textContent === '£' + amount) {
            btn.classList.add('active');
        }
    });
}

function processDonation() {
    var input = document.getElementById('donation-amount');
    var amount = input ? parseInt(input.value) : 0;
    
    if (!amount || amount < 1) {
        showPurchaseError('Please enter a valid amount (minimum £1)');
        return;
    }
    
    if (amount > 100) {
        showPurchaseError('Maximum donation is £100');
        return;
    }
    
    // Call Firebase Cloud Function
    fetch(CONFIG.FUNCTIONS_URL + '/createDonationSession', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: amount })
    })
    .then(function(response) { return response.json(); })
    .then(function(data) {
        if (data.url) {
            window.location.href = data.url;
        } else if (data.error) {
            showPurchaseError(data.error);
        }
    })
    .catch(function(error) {
        showPurchaseError('Donation failed. Please try again.');
        console.error('Donation error:', error);
    });
}

function showDonationInstructions(amount) {
    alert('Thank you for wanting to donate £' + amount + '!\n\n' +
        'To enable custom donations:\n' +
        '1. Create a Stripe Payment Link for £' + amount + '\n' +
        '2. Add it to config.js DONATION_LINKS\n\n' +
        'Or use one of the preset amounts!');
}

// =============================================
// PAYMENT SUCCESS HANDLER
// =============================================
function checkPaymentSuccess() {
    var urlParams = new URLSearchParams(window.location.search);
    var paymentSuccess = urlParams.get('payment_success');
    var packageId = urlParams.get('package');
    var donation = urlParams.get('donation');
    
    if (paymentSuccess === 'true') {
        if (packageId) {
            handleCreditPurchase(packageId);
        } else if (donation) {
            handleDonationSuccess(donation);
        }
        
        window.history.replaceState({}, document.title, window.location.pathname);
    }
}

function handleCreditPurchase(packageId) {
    var packages = {
        small: { credits: 50, name: '50 Credits' },
        medium: { credits: 200, name: '200 Credits' },
        large: { credits: 500, name: '500 Credits' }
    };
    
    var pkg = packages[packageId];
    if (!pkg) return;
    
    if (typeof addCredits === 'function') {
        addCredits(pkg.credits);
    }
    
    showPurchaseSuccess(pkg.credits);
}

function handleDonationSuccess(amount) {
    showDonationThankYou(amount);
}

function showPurchaseSuccess(credits) {
    var notification = document.createElement('div');
    notification.className = 'credit-notification';
    notification.innerHTML = '+' + credits + ' FC added';
    document.body.appendChild(notification);
    
    setTimeout(function() { notification.classList.add('show'); }, 100);
    setTimeout(function() {
        notification.classList.remove('show');
        setTimeout(function() { notification.remove(); }, 300);
    }, 5000);
}

function showDonationThankYou(amount) {
    var notification = document.createElement('div');
    notification.className = 'credit-notification';
    notification.innerHTML = 'Thank you for your £' + amount + ' donation!';
    document.body.appendChild(notification);
    
    setTimeout(function() { notification.classList.add('show'); }, 100);
    setTimeout(function() {
        notification.classList.remove('show');
        setTimeout(function() { notification.remove(); }, 300);
    }, 5000);
}

window.addEventListener('DOMContentLoaded', checkPaymentSuccess);

// =============================================
// AMBIENT SOUND SYSTEM
// =============================================
let currentAmbient = 'none';
let ambientAudio = null;
let ambientVolume = 0.02;

const AMBIENT_SOUNDS = {
    none: null,
    rain: 'https://firebasestorage.googleapis.com/v0/b/drivefocus-dc105.firebasestorage.app/o/rainambient.mp3?alt=media&token=7f835419-6bcd-4561-958c-2a4606cbd8fd',
    ocean: 'https://firebasestorage.googleapis.com/v0/b/drivefocus-dc105.firebasestorage.app/o/4K.mp3?alt=media&token=41ea34b7-4cfc-4ebe-a738-7111c231e4ef'
};

// =============================================
// UPDATED playAmbient FUNCTION
// Replace the existing playAmbient function in app.js (around line 1873)
// =============================================

function playAmbient(soundType) {
    document.querySelectorAll('.ambient-btn').forEach(function(btn) {
        btn.classList.remove('active');
        if (btn.getAttribute('data-sound') === soundType) {
            btn.classList.add('active');
        }
    });
    
    if (ambientAudio) {
        ambientAudio.pause();
        ambientAudio.currentTime = 0;
        ambientAudio = null;
    }
    
    currentAmbient = soundType;
    
    
    // Show/hide volume control AND move END SESSION button
    var volumeControl = document.getElementById('ambient-volume-control');
    var btnDrive = document.getElementById('btn-drive');
    
    if (volumeControl) {
        if (soundType === 'none') {
            volumeControl.style.display = 'none';
            if (btnDrive) btnDrive.classList.remove('volume-active');
        } else {
            volumeControl.style.display = 'block';
            if (btnDrive) btnDrive.classList.add('volume-active');
        }
    }
    
    if (soundType === 'none' || !AMBIENT_SOUNDS[soundType]) {
        return;
    }
    
    try {
        ambientAudio = new Audio(AMBIENT_SOUNDS[soundType]);
        ambientAudio.loop = true;
        ambientAudio.volume = ambientVolume;
        ambientAudio.play().catch(function() {});
    } catch (e) {}
}

function stopAmbientSound() {
    if (ambientAudio) {
        ambientAudio.pause();
        ambientAudio.currentTime = 0;
        ambientAudio = null;
    }
    currentAmbient = 'none';
    
    document.querySelectorAll('.ambient-btn').forEach(function(btn) {
        btn.classList.remove('active');
        if (btn.getAttribute('data-sound') === 'none') {
            btn.classList.add('active');
        }
    });
    
    // Hide volume control
    var volumeControl = document.getElementById('ambient-volume-control');
    if (volumeControl) {
        volumeControl.style.display = 'none';
    }
}

function setAmbientVolume(value) {
    ambientVolume = (value / 100) * 0.3;
    if (ambientAudio) {
        ambientAudio.volume = ambientVolume;
    }
}
// =============================================
// HOME STATS SYSTEM (WEEKLY)
// =============================================
function getWeekKey() {
    // Get ISO week number for current date
    var now = new Date();
    var startOfYear = new Date(now.getFullYear(), 0, 1);
    var days = Math.floor((now - startOfYear) / (24 * 60 * 60 * 1000));
    var weekNum = Math.ceil((days + startOfYear.getDay() + 1) / 7);
    return now.getFullYear() + '-W' + weekNum;
}

function loadSavedStats() {
    try {
        var currentWeek = getWeekKey();
        var savedWeek = localStorage.getItem('drivefocus_stats_week');
        
        // If it's a new week, reset weekly stats
        if (savedWeek !== currentWeek) {
            localStorage.setItem('drivefocus_stats_week', currentWeek);
            localStorage.setItem('drivefocus_weekly_time', '0');
            localStorage.setItem('drivefocus_weekly_distance', '0');
            localStorage.setItem('drivefocus_weekly_routes', '0');
        }
    } catch(e) {}
}

// =============================================
// HOME STATS SYSTEM
// =============================================

function updateHomeStats() {
    console.log('updateHomeStats called');
    
    var weeklySeconds, weeklyDist, weeklyRoutes, streak;
    
    // If logged in, use Firebase data (from userData in auth.js)
    if (typeof currentUser !== 'undefined' && currentUser && typeof userData !== 'undefined' && userData.weeklyStats) {
        weeklySeconds = userData.weeklyStats.time || 0;
        weeklyDist = userData.weeklyStats.distance || 0;
        weeklyRoutes = userData. weeklyStats.routes || 0;
        streak = userData. streak || 0;
        console.log('Using Firebase data');
    } else {
        // Fallback to localStorage (for guests/offline)
        weeklySeconds = parseInt(localStorage.getItem('drivefocus_weekly_time')) || 0;
        weeklyDist = parseFloat(localStorage.getItem('drivefocus_weekly_distance')) || 0;
        weeklyRoutes = parseInt(localStorage.getItem('drivefocus_weekly_routes')) || 0;
        streak = parseInt(localStorage.getItem('drivefocus_streak')) || 0;
        console.log('Using localStorage data');
    }

    // Calculate display strings
    var hours = Math.floor(weeklySeconds / 3600);
    var minutes = Math. floor((weeklySeconds % 3600) / 60);
    var timeStr = hours > 0 ? hours + 'h ' + minutes + 'm' : minutes + 'm';

    // Update HTML Elements
    var timeEl = document.getElementById('stat-total-time');
    var routesEl = document.getElementById('stat-routes-completed');
    var distanceEl = document. getElementById('stat-distance');
    var streakEl = document. getElementById('stat-streak');

    if (timeEl) timeEl.textContent = timeStr || '0m';
    if (routesEl) routesEl.textContent = weeklyRoutes || 0;
    if (distanceEl) distanceEl.textContent = (weeklyDist || 0).toFixed(1) + ' mi';
    if (streakEl) {
        streakEl.textContent = streak;
        if (streak > 0 && streakEl.parentElement) {
            streakEl.parentElement.classList.add('has-streak');
        }
    }
}


function saveWeeklyStats(seconds, distance) {
    console.log('saveWeeklyStats called with:', seconds, 'seconds,', distance, 'distance');
    
    // Save to localStorage (for offline/guest mode)
    try {
        var currentWeek = getWeekKey();
        var savedWeek = localStorage.getItem('drivefocus_stats_week');
        
        if (savedWeek !== currentWeek) {
            localStorage.setItem('drivefocus_stats_week', currentWeek);
            localStorage.setItem('drivefocus_weekly_time', '0');
            localStorage.setItem('drivefocus_weekly_distance', '0');
            localStorage.setItem('drivefocus_weekly_routes', '0');
        }
        
        var weeklyTime = parseInt(localStorage.getItem('drivefocus_weekly_time')) || 0;
        var weeklyDist = parseFloat(localStorage.getItem('drivefocus_weekly_distance')) || 0;
        var weeklyRoutes = parseInt(localStorage.getItem('drivefocus_weekly_routes')) || 0;
        
        var newTime = weeklyTime + seconds;
        var newDist = weeklyDist + distance;
        var newRoutes = weeklyRoutes + 1;
        
        localStorage. setItem('drivefocus_weekly_time', newTime. toString());
        localStorage.setItem('drivefocus_weekly_distance', newDist.toString());
        localStorage.setItem('drivefocus_weekly_routes', newRoutes.toString());
        
        console.log('Stats saved to localStorage');
    } catch(e) {
        console.error('Error saving to localStorage:', e);
    }
    
    // ALSO save to Firebase for cross-device sync (if logged in)
    if (typeof updateWeeklyStats === 'function') {
        updateWeeklyStats(seconds, distance);
        console.log('Stats saved to Firebase');
    }
}
function calculateStreak() {
    try {
        var lastDrive = localStorage.getItem('drivefocus_last_drive');
        var streakCount = parseInt(localStorage.getItem('drivefocus_streak') || '0');
        
        if (!lastDrive) return 0;
        
        var lastDate = new Date(lastDrive);
        var today = new Date();
        
        lastDate.setHours(0, 0, 0, 0);
        today.setHours(0, 0, 0, 0);
        
        var diffDays = Math.floor((today - lastDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 0 || diffDays === 1) {
            return streakCount;
        } else {
            localStorage.setItem('drivefocus_streak', '0');
            return 0;
        }
    } catch(e) {
        return 0;
    }
}

function updateStreak() {
    try {
        var lastDrive = localStorage.getItem('drivefocus_last_drive');
        var today = new Date().toDateString();
        
        if (lastDrive !== today) {
            var yesterday = new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            
            if (lastDrive === yesterday.toDateString()) {
                var streak = parseInt(localStorage.getItem('drivefocus_streak') || '0') + 1;
                localStorage.setItem('drivefocus_streak', streak.toString());
            } else if (!lastDrive) {
                localStorage.setItem('drivefocus_streak', '1');
            } else {
                localStorage.setItem('drivefocus_streak', '1');
            }
            
            localStorage.setItem('drivefocus_last_drive', today);
        }
        
        updateHomeStats();
    } catch(e) {}
}

// =============================================
// COUNTRY VISIT TRACKING
// =============================================
function trackCountryVisit(countryId) {
    if (!countryId) return;
    try {
        var saved = localStorage.getItem('drivefocus_visited_countries');
        var visited = saved ? JSON.parse(saved) : [];
        if (!visited.includes(countryId)) {
            visited.push(countryId);
            localStorage.setItem('drivefocus_visited_countries', JSON.stringify(visited));
        }
    } catch (e) {}
}

function getVisitedCountries() {
    try {
        var saved = localStorage.getItem('drivefocus_visited_countries');
        return saved ? JSON.parse(saved) : [];
    } catch (e) {
        return [];
    }
}

// =============================================
// CUSTOM VOLUME SLIDER FOR MOBILE
// =============================================



function setAmbientVolume(value) {
    ambientVolume = (value / 100) * 0.3;
    if (ambientAudio) {
        ambientAudio.volume = ambientVolume;
    }
}

// MOBILE VOLUME FIX - Direct global access
setInterval(function() {
    var slider = document.getElementById('ambient-volume');
    if (!slider) return;
    
    var currentValue = parseInt(slider.value);
    var newVol = (currentValue / 100) * 0.3;
    
    // Update global ambientVolume
    ambientVolume = newVol;
    
    // Update audio if exists
    if (ambientAudio) {
        ambientAudio.volume = newVol;
    }
})