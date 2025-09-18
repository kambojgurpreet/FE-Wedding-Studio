// Wedding Studio Service Worker - Enhanced PWA Features
const CACHE_NAME = 'wedding-studio-v2';
const STATIC_CACHE = 'wedding-studio-static-v2';
const DYNAMIC_CACHE = 'wedding-studio-dynamic-v2';
const VIDEO_CACHE = 'wedding-studio-videos-v2';
const IMAGE_CACHE = 'wedding-studio-images-v2';
const API_CACHE = 'wedding-studio-api-v2';
const API_BASE_URL = self.location.origin;

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/static/js/bundle.js',
  '/static/css/main.css',
  '/manifest.json',
  '/icons/icon-192x192.png',
  '/icons/icon-512x512.png',
  '/favicon.ico',
  // Add additional static assets
  '/offline.html', // We'll create this
];

// API endpoints to cache
const API_ENDPOINTS = [
  '/api/v1/videos',
  '/api/v1/gallery',
  '/api/v1/moodboards',
  '/api/v1/couples',
  '/api/v1/bookings'
];

// File type patterns
const VIDEO_EXTENSIONS = ['.mp4', '.webm', '.ogg', '.mov', '.avi'];
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg'];
const AUDIO_EXTENSIONS = ['.mp3', '.wav', '.ogg', '.aac'];

// Network timeout for fetch requests
const NETWORK_TIMEOUT = 5000;

// Cache size limits
const MAX_DYNAMIC_CACHE_SIZE = 100;
const MAX_VIDEO_CACHE_SIZE = 20;
const MAX_IMAGE_CACHE_SIZE = 200;
const MAX_API_CACHE_SIZE = 50;

// Cache strategies
const CACHE_STRATEGIES = {
  CACHE_FIRST: 'cache-first',
  NETWORK_FIRST: 'network-first',
  STALE_WHILE_REVALIDATE: 'stale-while-revalidate',
  NETWORK_ONLY: 'network-only',
  CACHE_ONLY: 'cache-only'
};

// Install event - cache static assets and create offline page
self.addEventListener('install', (event) => {
  console.log('Service Worker: Installing version 2...');
  
  event.waitUntil(
    Promise.all([
      // Cache static assets
      caches.open(STATIC_CACHE).then((cache) => {
        console.log('Service Worker: Caching static assets');
        return cache.addAll(STATIC_ASSETS);
      }),
      
      // Create offline page
      caches.open(DYNAMIC_CACHE).then((cache) => {
        return fetch('/offline.html').then((response) => {
          if (response.ok) {
            return cache.put('/offline.html', response);
          }
        }).catch(() => {
          // Create a simple offline page if it doesn't exist
          const offlineResponse = new Response(`
            <!DOCTYPE html>
            <html>
            <head>
              <title>Wedding Studio AI - Offline</title>
              <meta name="viewport" content="width=device-width, initial-scale=1">
              <style>
                body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; 
                       text-align: center; padding: 2rem; background: #f9fafb; }
                .container { max-width: 400px; margin: 0 auto; }
                .icon { font-size: 4rem; margin: 2rem 0; }
                h1 { color: #374151; margin: 1rem 0; }
                p { color: #6b7280; line-height: 1.6; }
                .btn { background: #d97706; color: white; padding: 0.75rem 1.5rem; 
                       border: none; border-radius: 0.5rem; margin-top: 1rem; cursor: pointer; }
              </style>
            </head>
            <body>
              <div class="container">
                <div class="icon">💔</div>
                <h1>You're Offline</h1>
                <p>It looks like you're not connected to the internet. Don't worry, some features of Wedding Studio AI are still available offline.</p>
                <button class="btn" onclick="window.location.reload()">Try Again</button>
              </div>
            </body>
            </html>
          `, { headers: { 'Content-Type': 'text/html' } });
          return cache.put('/offline.html', offlineResponse);
        });
      })
    ])
    .then(() => {
      console.log('Service Worker: Installation complete');
      return self.skipWaiting();
    })
    .catch((error) => {
      console.error('Service Worker: Installation failed:', error);
    })
  );
});

// Activate event - clean up old caches and claim clients
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating...');
  
// Activate event - clean up old caches and claim clients
self.addEventListener('activate', (event) => {
  console.log('Service Worker: Activating version 2...');
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        const cacheWhitelist = [STATIC_CACHE, DYNAMIC_CACHE, VIDEO_CACHE, IMAGE_CACHE, API_CACHE];
        return Promise.all(
          cacheNames.map((cacheName) => {
            if (!cacheWhitelist.includes(cacheName)) {
              console.log('Service Worker: Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      })
      .then(() => {
        console.log('Service Worker: Activated and claimed clients');
        return self.clients.claim();
      })
  );
});

// Fetch event - enhanced request handling with cache strategies
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip Chrome extension requests
  if (url.protocol === 'chrome-extension:') {
    return;
  }

  // Route requests to appropriate handlers
  if (isVideoRequest(request)) {
    event.respondWith(handleVideoRequest(request));
  } else if (isImageRequest(request)) {
    event.respondWith(handleImageRequest(request));
  } else if (isStaticAsset(request)) {
    event.respondWith(handleStaticAsset(request));
  } else if (isAPIRequest(request)) {
    event.respondWith(handleAPIRequest(request));
  } else if (isNavigationRequest(request)) {
    event.respondWith(handleNavigationRequest(request));
  } else {
    event.respondWith(handleDynamicRequest(request));
  }
});

// Enhanced request type detection
function isVideoRequest(request) {
  const url = new URL(request.url);
  return VIDEO_EXTENSIONS.some(ext => url.pathname.toLowerCase().includes(ext)) ||
         url.pathname.includes('/video/') ||
         url.pathname.includes('/api/v1/videos/') ||
         request.headers.get('accept')?.includes('video/');
}

function isImageRequest(request) {
  const url = new URL(request.url);
  return IMAGE_EXTENSIONS.some(ext => url.pathname.toLowerCase().includes(ext)) ||
         url.pathname.includes('/images/') ||
         url.pathname.includes('/uploads/') ||
         request.headers.get('accept')?.includes('image/');
}

function isStaticAsset(request) {
  const url = new URL(request.url);
  return url.pathname.includes('/static/') ||
         url.pathname.includes('/icons/') ||
         url.pathname.includes('/manifest.json') ||
         url.pathname.includes('/favicon.ico') ||
         url.pathname.endsWith('.css') ||
         url.pathname.endsWith('.js') ||
         url.pathname.endsWith('.woff') ||
         url.pathname.endsWith('.woff2') ||
         url.pathname.endsWith('.ttf');
}

function isAPIRequest(request) {
  const url = new URL(request.url);
  return url.pathname.startsWith('/api/');
}

function isNavigationRequest(request) {
  return request.mode === 'navigate';
}

// Enhanced video request handler with progressive loading
async function handleVideoRequest(request) {
  console.log('Service Worker: Handling video request:', request.url);
  
  try {
    // Check cache first for partial content or complete video
    const cache = await caches.open(VIDEO_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      console.log('Service Worker: Serving video from cache');
      return cachedResponse;
    }

    // For large videos, implement streaming strategy
    const response = await fetchWithTimeout(request, NETWORK_TIMEOUT * 4);
    
    if (response && response.ok) {
      // Only cache smaller video files or thumbnails
      const contentLength = response.headers.get('content-length');
      const isSmallVideo = !contentLength || parseInt(contentLength) < 20 * 1024 * 1024; // 20MB
      
      if (isSmallVideo) {
        cache.put(request, response.clone());
        await limitCacheSize(VIDEO_CACHE, MAX_VIDEO_CACHE_SIZE);
      }
      
      return response;
    }

    // Offline fallback
    return createOfflineVideoResponse();

  } catch (error) {
    console.error('Service Worker: Video request failed:', error);
    return createOfflineVideoResponse();
  }
}

// Enhanced image request handler with WebP support
async function handleImageRequest(request) {
  console.log('Service Worker: Handling image request:', request.url);
  
  try {
    // Stale-while-revalidate strategy for images
    const cache = await caches.open(IMAGE_CACHE);
    const cachedResponse = await cache.match(request);
    
    // Serve from cache if available
    if (cachedResponse) {
      // Revalidate in background
      fetchAndUpdateCache(request, cache);
      return cachedResponse;
    }

    // Fetch from network
    const response = await fetchWithTimeout(request, NETWORK_TIMEOUT);
    
    if (response && response.ok) {
      // Cache successful responses
      cache.put(request, response.clone());
      await limitCacheSize(IMAGE_CACHE, MAX_IMAGE_CACHE_SIZE);
      return response;
    }

    // Return placeholder for failed image requests
    return createPlaceholderImageResponse();

  } catch (error) {
    console.error('Service Worker: Image request failed:', error);
    return createPlaceholderImageResponse();
  }
}

// Enhanced static asset handler
async function handleStaticAsset(request) {
  try {
    // Cache-first strategy for static assets
    const cache = await caches.open(STATIC_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }

    // Fetch and cache
    const response = await fetchWithTimeout(request, NETWORK_TIMEOUT);
    if (response && response.ok) {
      cache.put(request, response.clone());
      return response;
    }

    throw new Error('Failed to fetch static asset');

  } catch (error) {
    console.error('Service Worker: Static asset request failed:', error);
    
    // Return minimal fallback for critical assets
    if (request.url.includes('main.css')) {
      return createFallbackCSSResponse();
    }
    
    return new Response('Asset not available offline', { 
      status: 503,
      statusText: 'Service Unavailable' 
    });
  }
}

// Enhanced API request handler with intelligent caching
async function handleAPIRequest(request) {
  const url = new URL(request.url);
  console.log('Service Worker: Handling API request:', url.pathname);
  
  try {
    // Different strategies for different endpoints
    if (url.pathname.includes('/auth/') || url.pathname.includes('/login')) {
      // Network-only for auth endpoints
      return await fetchWithTimeout(request, NETWORK_TIMEOUT);
    }
    
    if (url.pathname.includes('/analytics') || url.pathname.includes('/metrics')) {
      // Network-only for real-time data
      return await fetchWithTimeout(request, NETWORK_TIMEOUT);
    }

    // Stale-while-revalidate for most API endpoints
    const cache = await caches.open(API_CACHE);
    const cachedResponse = await cache.match(request);
    
    // Serve stale content immediately
    if (cachedResponse) {
      // Update in background
      fetchAndUpdateCache(request, cache);
      return cachedResponse;
    }

    // Fetch fresh data
    const response = await fetchWithTimeout(request, NETWORK_TIMEOUT);
    
    if (response && response.ok) {
      // Cache successful API responses
      cache.put(request, response.clone());
      await limitCacheSize(API_CACHE, MAX_API_CACHE_SIZE);
      return response;
    }

    // Return cached fallback or error
    const fallbackResponse = await cache.match(request);
    if (fallbackResponse) {
      return fallbackResponse;
    }

    return createOfflineAPIResponse(url.pathname);

  } catch (error) {
    console.error('Service Worker: API request failed:', error);
    
    // Try to return cached response
    const cache = await caches.open(API_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    return createOfflineAPIResponse(url.pathname);
  }
}

// Enhanced navigation request handler (App Shell)
async function handleNavigationRequest(request) {
  console.log('Service Worker: Handling navigation request:', request.url);
  
  try {
    // Try network first for navigation
    const response = await fetchWithTimeout(request, NETWORK_TIMEOUT);
    
    if (response && response.ok) {
      // Cache successful navigation responses
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, response.clone());
      return response;
    }

    throw new Error('Network response not ok');

  } catch (error) {
    console.error('Service Worker: Navigation request failed:', error);
    
    // Return cached page or app shell
    const cache = await caches.open(DYNAMIC_CACHE);
    const cachedResponse = await cache.match(request);
    
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return app shell (index.html) for SPA routes
    const appShell = await cache.match('/');
    if (appShell) {
      return appShell;
    }
    
    // Last resort: offline page
    return await cache.match('/offline.html') || createOfflinePageResponse();
  }
}
    }

    throw new Error('Network response not ok');

  } catch (error) {
    console.error('Service Worker: Static asset request failed:', error);
    
    // Return a generic offline response for missing assets
    if (request.url.includes('.css')) {
      return new Response('/* Offline */', { 
        headers: { 'Content-Type': 'text/css' }
      });
    }
    
    throw error;
  }
}

// Handle API requests with network-first strategy
async function handleAPIRequest(request) {
  try {
    // Try network first
    const networkResponse = await fetchWithTimeout(request, NETWORK_TIMEOUT);
    
    if (networkResponse && networkResponse.ok) {
      // Cache successful API responses (GET only)
      if (request.method === 'GET') {
        const cache = await caches.open(DYNAMIC_CACHE);
        cache.put(request, networkResponse.clone());
        await limitCacheSize(DYNAMIC_CACHE, MAX_DYNAMIC_CACHE_SIZE);
      }
      return networkResponse;
    }

    throw new Error('Network response not ok');

  } catch (error) {
    console.log('Service Worker: API network failed, trying cache:', request.url);
    
    // Fall back to cache for GET requests
    if (request.method === 'GET') {
      const cachedResponse = await caches.match(request, { cacheName: DYNAMIC_CACHE });
      if (cachedResponse) {
        return cachedResponse;
      }
    }

    // Return offline response for API failures
    return new Response(JSON.stringify({ 
      error: 'Offline', 
      message: 'This feature requires an internet connection' 
    }), {
      status: 503,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Handle other dynamic requests
async function handleDynamicRequest(request) {
  try {
    // Try network first
    const networkResponse = await fetchWithTimeout(request, NETWORK_TIMEOUT);
    
    if (networkResponse && networkResponse.ok) {
      // Cache the response
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, networkResponse.clone());
      await limitCacheSize(DYNAMIC_CACHE, MAX_DYNAMIC_CACHE_SIZE);
      return networkResponse;
    }

    throw new Error('Network response not ok');

  } catch (error) {
    console.log('Service Worker: Dynamic request failed, trying cache:', request.url);
    
    // Fall back to cache
    const cachedResponse = await caches.match(request, { cacheName: DYNAMIC_CACHE });
    if (cachedResponse) {
      return cachedResponse;
    }

    // Return offline page for navigation requests
    if (request.mode === 'navigate') {
      const offlineResponse = await caches.match('/', { cacheName: STATIC_CACHE });
      if (offlineResponse) {
        return offlineResponse;
      }
    }

    throw error;
  }
}

// Fetch with timeout
function fetchWithTimeout(request, timeout) {
  return Promise.race([
    fetch(request),
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error('Request timeout')), timeout)
    )
  ]);
}

// Limit cache size by removing oldest entries
async function limitCacheSize(cacheName, maxItems) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  
  if (keys.length > maxItems) {
    const keysToDelete = keys.slice(0, keys.length - maxItems);
    await Promise.all(keysToDelete.map(key => cache.delete(key)));
    console.log(`Service Worker: Cleaned ${keysToDelete.length} items from ${cacheName}`);
  }
}

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync triggered:', event.tag);
  
  if (event.tag === 'upload-video') {
    event.waitUntil(handleOfflineVideoUpload());
  } else if (event.tag === 'share-analytics') {
    event.waitUntil(handleOfflineAnalytics());
  }
});

// Handle offline video uploads
async function handleOfflineVideoUpload() {
  try {
    // Get pending uploads from IndexedDB or localStorage
    const pendingUploads = JSON.parse(localStorage.getItem('pendingUploads') || '[]');
    
    for (const upload of pendingUploads) {
      try {
        const response = await fetch('/api/videos/upload', {
          method: 'POST',
          body: upload.formData,
          headers: upload.headers
        });
        
        if (response.ok) {
          // Remove from pending uploads
          const index = pendingUploads.indexOf(upload);
          pendingUploads.splice(index, 1);
          localStorage.setItem('pendingUploads', JSON.stringify(pendingUploads));
          
          // Notify user
          self.registration.showNotification('Upload Complete', {
            body: 'Your video upload completed successfully',
            icon: '/icons/icon-192x192.png',
            badge: '/icons/icon-72x72.png'
          });
        }
      } catch (error) {
        console.error('Service Worker: Failed to sync upload:', error);
      }
    }
  } catch (error) {
    console.error('Service Worker: Background sync failed:', error);
  }
}

// Handle offline analytics
async function handleOfflineAnalytics() {
  try {
    const pendingAnalytics = JSON.parse(localStorage.getItem('pendingAnalytics') || '[]');
    
    for (const analytics of pendingAnalytics) {
      try {
        const response = await fetch('/analytics', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(analytics)
        });
        
        if (response.ok) {
          const index = pendingAnalytics.indexOf(analytics);
          pendingAnalytics.splice(index, 1);
          localStorage.setItem('pendingAnalytics', JSON.stringify(pendingAnalytics));
        }
      } catch (error) {
        console.error('Service Worker: Failed to sync analytics:', error);
      }
    }
  } catch (error) {
    console.error('Service Worker: Analytics sync failed:', error);
  }
}

// Enhanced Push notifications
self.addEventListener('push', (event) => {
  console.log('Service Worker: Push event received');
  
  if (!event.data) {
    console.log('Service Worker: Push event had no data');
    return;
  }

  try {
    const data = event.data.json();
    console.log('Service Worker: Push data:', data);

    const notificationOptions = {
      body: data.body,
      icon: data.icon || '/icons/icon-192x192.png',
      badge: data.badge || '/icons/icon-72x72.png',
      image: data.image,
      data: data.data || {},
      actions: data.actions || [
        {
          action: 'view',
          title: 'View',
          icon: '/icons/view-icon.png'
        },
        {
          action: 'dismiss',
          title: 'Dismiss',
          icon: '/icons/dismiss-icon.png'
        }
      ],
      tag: data.tag || 'wedding-studio-notification',
      requireInteraction: data.priority === 'high',
      silent: data.priority === 'low',
      timestamp: Date.now(),
      vibrate: data.vibrate || [200, 100, 200],
      dir: 'auto',
      lang: 'en'
    };

    event.waitUntil(
      Promise.all([
        // Show the notification
        self.registration.showNotification(data.title || 'Wedding Studio', notificationOptions),
        // Track delivery
        trackNotificationEvent(data.id, 'delivered', data.data)
      ])
    );

  } catch (error) {
    console.error('Service Worker: Error processing push event:', error);
    
    // Fallback notification
    const fallbackData = {
      title: 'Wedding Studio',
      body: event.data ? event.data.text() : 'New update available'
    };
    
    event.waitUntil(
      self.registration.showNotification(fallbackData.title, {
        body: fallbackData.body,
        icon: '/icons/icon-192x192.png',
        badge: '/icons/icon-72x72.png',
        vibrate: [200, 100, 200],
        tag: 'wedding-studio-fallback'
      })
    );
  }
});

// Enhanced Notification click handler
self.addEventListener('notificationclick', (event) => {
  console.log('Service Worker: Notification click event:', event);
  
  const notification = event.notification;
  const action = event.action;
  const data = notification.data || {};

  // Close the notification
  notification.close();

  // Track the click event
  event.waitUntil(
    trackNotificationEvent(data.notificationId, 'clicked', {
      action: action,
      timestamp: Date.now()
    })
  );

  if (action === 'dismiss') {
    // Just close the notification, don't open anything
    return;
  }

  // Determine the URL to open
  let urlToOpen = '/';
  
  if (data.url) {
    urlToOpen = data.url;
  } else if (data.projectId) {
    urlToOpen = `/projects/${data.projectId}`;
  } else if (data.bookingId) {
    urlToOpen = `/bookings/${data.bookingId}`;
  } else if (action === 'view' && data.type) {
    switch (data.type) {
      case 'booking':
        urlToOpen = '/bookings';
        break;
      case 'project':
        urlToOpen = '/projects';
        break;
      case 'message':
        urlToOpen = '/messages';
        break;
      case 'payment':
        urlToOpen = '/payments';
        break;
      default:
        urlToOpen = '/dashboard';
    }
  }

  // Open the appropriate page
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      // Check if there's already a window/tab open with the target URL
      for (const client of clientList) {
        if (client.url.includes(urlToOpen) && 'focus' in client) {
          return client.focus();
        }
      }
      
      // If no existing window, open a new one
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});

// Notification close event
self.addEventListener('notificationclose', (event) => {
  console.log('Service Worker: Notification close event:', event);
  
  const notification = event.notification;
  const data = notification.data || {};

  // Track the dismiss event
  event.waitUntil(
    trackNotificationEvent(data.notificationId, 'dismissed', {
      timestamp: Date.now()
    })
  );
});

// Background sync for offline actions
self.addEventListener('sync', (event) => {
  console.log('Service Worker: Background sync event:', event.tag);
  
  if (event.tag === 'notification-tracking') {
    event.waitUntil(syncNotificationTracking());
  }
});

// Helper function to track notification events
async function trackNotificationEvent(notificationId, eventType, data = {}) {
  if (!notificationId) {
    console.warn('Service Worker: Cannot track event: missing notificationId');
    return;
  }

  const trackingData = {
    notification_id: notificationId,
    event_type: eventType,
    data: data,
    timestamp: new Date().toISOString(),
    user_agent: navigator.userAgent
  };

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/notifications/track`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
      },
      body: JSON.stringify(trackingData)
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    console.log(`Service Worker: Tracked ${eventType} event for notification ${notificationId}`);
  } catch (error) {
    console.error('Service Worker: Failed to track notification event:', error);
    
    // Store for later sync when online
    try {
      const db = await openIndexedDB();
      const transaction = db.transaction(['pending_tracking'], 'readwrite');
      const store = transaction.objectStore('pending_tracking');
      await store.add({
        ...trackingData,
        id: Date.now() + Math.random()
      });
      
      // Register for background sync
      if ('serviceWorker' in navigator && 'sync' in window.ServiceWorkerRegistration.prototype) {
        await self.registration.sync.register('notification-tracking');
      }
    } catch (dbError) {
      console.error('Service Worker: Failed to store tracking data for offline sync:', dbError);
    }
  }
}

// Helper function to sync pending notification tracking data
async function syncNotificationTracking() {
  try {
    const db = await openIndexedDB();
    const transaction = db.transaction(['pending_tracking'], 'readwrite');
    const store = transaction.objectStore('pending_tracking');
    const pendingEvents = await store.getAll();

    for (const event of pendingEvents) {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v1/notifications/track`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json'
          },
          body: JSON.stringify(event)
        });

        if (response.ok) {
          await store.delete(event.id);
          console.log('Service Worker: Synced pending tracking event:', event.id);
        }
      } catch (error) {
        console.error('Service Worker: Failed to sync tracking event:', error);
      }
    }
  } catch (error) {
    console.error('Service Worker: Failed to sync notification tracking:', error);
  }
}

// Helper function to open IndexedDB for offline storage
function openIndexedDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('WeddingStudioNotifications', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      
      if (!db.objectStoreNames.contains('pending_tracking')) {
        const store = db.createObjectStore('pending_tracking', { keyPath: 'id' });
        store.createIndex('timestamp', 'timestamp', { unique: false });
      }
    };
  });
}

// Message handler for communication with main thread
self.addEventListener('message', (event) => {
  console.log('Service Worker: Message received:', event.data);
  
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  } else if (event.data && event.data.type === 'CACHE_STATS') {
    getCacheStats().then(stats => {
      event.ports[0].postMessage(stats);
    });
  }
});

// Get cache statistics
async function getCacheStats() {
  const cacheNames = await caches.keys();
  const stats = {};
  
  for (const cacheName of cacheNames) {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    stats[cacheName] = keys.length;
  }
  
  return stats;
}

// ===== ENHANCED PWA UTILITY FUNCTIONS =====

// Enhanced dynamic request handler
async function handleDynamicRequest(request) {
  try {
    // Network-first strategy for dynamic content
    const response = await fetchWithTimeout(request, NETWORK_TIMEOUT);
    
    if (response && response.ok) {
      // Cache successful responses
      const cache = await caches.open(DYNAMIC_CACHE);
      cache.put(request, response.clone());
      await limitCacheSize(DYNAMIC_CACHE, MAX_DYNAMIC_CACHE_SIZE);
      return response;
    }

    throw new Error('Network response not ok');

  } catch (error) {
    console.error('Service Worker: Dynamic request failed:', error);
    
    // Try cached version
    const cachedResponse = await caches.match(request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // Return offline page for navigation requests
    if (request.mode === 'navigate') {
      const cache = await caches.open(DYNAMIC_CACHE);
      return await cache.match('/offline.html') || createOfflinePageResponse();
    }
    
    return new Response('Content not available offline', { 
      status: 503,
      statusText: 'Service Unavailable' 
    });
  }
}

// Fetch with timeout utility
async function fetchWithTimeout(request, timeout = NETWORK_TIMEOUT) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeout);
  
  try {
    const response = await fetch(request, {
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

// Background fetch and cache update
async function fetchAndUpdateCache(request, cache) {
  try {
    const response = await fetchWithTimeout(request, NETWORK_TIMEOUT);
    if (response && response.ok) {
      cache.put(request, response.clone());
    }
  } catch (error) {
    console.log('Background cache update failed:', error);
  }
}

// Cache size limiting utility
async function limitCacheSize(cacheName, maxItems) {
  try {
    const cache = await caches.open(cacheName);
    const keys = await cache.keys();
    
    if (keys.length > maxItems) {
      // Remove oldest entries
      const keysToDelete = keys.slice(0, keys.length - maxItems);
      await Promise.all(keysToDelete.map(key => cache.delete(key)));
      console.log(`Service Worker: Cleaned ${keysToDelete.length} items from ${cacheName}`);
    }
  } catch (error) {
    console.error('Cache size limiting failed:', error);
  }
}

// Create offline fallback responses
function createOfflinePageResponse() {
  return new Response(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>Wedding Studio AI - Offline</title>
      <meta name="viewport" content="width=device-width, initial-scale=1">
      <style>
        body { 
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; 
          text-align: center; padding: 2rem; background: #f9fafb; margin: 0;
        }
        .container { max-width: 400px; margin: 2rem auto; }
        .icon { font-size: 4rem; margin: 2rem 0; }
        h1 { color: #374151; margin: 1rem 0; }
        p { color: #6b7280; line-height: 1.6; margin: 1rem 0; }
        .btn { 
          background: #d97706; color: white; padding: 0.75rem 1.5rem; 
          border: none; border-radius: 0.5rem; margin: 0.5rem; cursor: pointer;
          text-decoration: none; display: inline-block;
        }
        .features { text-align: left; margin: 2rem 0; }
        .features li { margin: 0.5rem 0; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="icon">💔</div>
        <h1>You're Offline</h1>
        <p>Don't worry! Some features of Wedding Studio AI are still available offline:</p>
        <ul class="features">
          <li>Browse cached photos and videos</li>
          <li>View saved moodboards</li>
          <li>Access booking information</li>
          <li>Use the photo editor tools</li>
        </ul>
        <button class="btn" onclick="window.location.reload()">Try Again</button>
        <a href="/" class="btn" style="background: #6b7280;">Go Home</a>
      </div>
    </body>
    </html>
  `, { 
    headers: { 
      'Content-Type': 'text/html',
      'Cache-Control': 'no-cache'
    } 
  });
}

function createOfflineVideoResponse() {
  return new Response(JSON.stringify({
    error: 'Video not available offline',
    message: 'This video is not cached for offline viewing. Please connect to the internet to watch.',
    type: 'offline_error'
  }), { 
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'application/json' }
  });
}

function createPlaceholderImageResponse() {
  // SVG placeholder for missing images
  const placeholder = `
    <svg width="400" height="300" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#f3f4f6"/>
      <text x="50%" y="50%" text-anchor="middle" dy=".3em" fill="#9ca3af" font-family="Arial, sans-serif" font-size="16">
        Image not available offline
      </text>
    </svg>
  `;
  
  return new Response(placeholder, { 
    headers: { 'Content-Type': 'image/svg+xml' }
  });
}

function createOfflineAPIResponse(pathname) {
  return new Response(JSON.stringify({
    error: 'API not available offline',
    message: 'This data is not cached for offline use. Please connect to the internet.',
    endpoint: pathname,
    timestamp: new Date().toISOString()
  }), { 
    status: 503,
    statusText: 'Service Unavailable',
    headers: { 'Content-Type': 'application/json' }
  });
}

function createFallbackCSSResponse() {
  const fallbackCSS = `
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; 
      margin: 0; padding: 1rem; background: #f9fafb; color: #374151; 
    }
    .container { max-width: 1200px; margin: 0 auto; }
    .offline-notice { 
      background: #fef3c7; border: 1px solid #f59e0b; color: #92400e; 
      padding: 1rem; border-radius: 0.5rem; margin: 1rem 0; text-align: center; 
    }
    .btn { 
      background: #d97706; color: white; padding: 0.5rem 1rem; 
      border: none; border-radius: 0.25rem; cursor: pointer; 
    }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(300px, 1fr)); gap: 1rem; }
    .card { background: white; padding: 1rem; border-radius: 0.5rem; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
  `;
  
  return new Response(fallbackCSS, { 
    headers: { 'Content-Type': 'text/css' }
  });
}
