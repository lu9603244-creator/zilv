/* 自律系统 Service Worker
   注意：同一份文件也会被页面用 <script> 载入（仅为让发布时把文件打进包里），
   所以在普通页面环境下什么都不做。 */
(function(){
  if(typeof window !== 'undefined') return;   /* 页面环境：直接退出 */
  var CACHE = 'zilv-cache-v1';

  self.addEventListener('install', function(){ self.skipWaiting(); });
  self.addEventListener('activate', function(e){
    e.waitUntil(
      caches.keys().then(function(keys){
        return Promise.all(keys.map(function(k){ if(k !== CACHE) return caches.delete(k); }));
      }).then(function(){ return self.clients.claim(); })
    );
  });

  self.addEventListener('fetch', function(e){
    if(e.request.method !== 'GET') return;
    if(e.request.mode === 'navigate'){
      e.respondWith(
        fetch(e.request).then(function(res){
          var copy = res.clone();
          caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
          return res;
        }).catch(function(){ return caches.match(e.request); })
      );
      return;
    }
    e.respondWith(
      caches.match(e.request).then(function(hit){
        return hit || fetch(e.request).then(function(res){
          if(res && res.status === 200 && res.type === 'basic'){
            var copy = res.clone();
            caches.open(CACHE).then(function(c){ c.put(e.request, copy); });
          }
          return res;
        });
      })
    );
  });
})();
