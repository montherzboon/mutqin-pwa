const CACHE_NAME = 'mutqin-v1';
const urlsToCache = [
    '/',
    '/index.html',
    '/styles.css',
    '/app.js',
    '/manifest.json'
];

// التثبيت - تخزين الملفات في الذاكرة المؤقتة
self.addEventListener('install', event => {
    console.log('Service Worker: تثبيت...');
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('Service Worker: تخزين الملفات');
                return cache.addAll(urlsToCache);
            })
    );
});

// التفعيل - حذف الذاكرة المؤقتة القديمة
self.addEventListener('activate', event => {
    console.log('Service Worker: تفعيل...');
    event.waitUntil(
        caches.keys().then(cacheNames => {
            return Promise.all(
                cacheNames.map(cacheName => {
                    if (cacheName !== CACHE_NAME) {
                        console.log('Service Worker: حذف ذاكرة قديمة', cacheName);
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
});

// الاسترجاع - استخدام الذاكرة المؤقتة أولاً
self.addEventListener('fetch', event => {
    event.respondWith(
        caches.match(event.request)
            .then(response => {
                // إذا وُجد في الذاكرة، استخدمه
                if (response) {
                    return response;
                }
                
                // وإلا، اجلبه من الشبكة
                return fetch(event.request).then(response => {
                    // لا تخزن الاستجابات غير الصحيحة
                    if (!response || response.status !== 200 || response.type === 'error') {
                        return response;
                    }
                    
                    // نسخ الاستجابة
                    const responseToCache = response.clone();
                    
                    caches.open(CACHE_NAME)
                        .then(cache => {
                            cache.put(event.request, responseToCache);
                        });
                    
                    return response;
                });
            })
            .catch(() => {
                // في حالة الفشل، يمكن عرض صفحة offline مخصصة
                return new Response('غير متصل بالإنترنت', {
                    status: 503,
                    statusText: 'Service Unavailable',
                    headers: new Headers({
                        'Content-Type': 'text/plain'
                    })
                });
            })
    );
});
