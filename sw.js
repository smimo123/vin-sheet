var VER="2026.12.24-7";
var CACHE="dvs-"+VER;
var LIBS=["https://cdn.jsdelivr.net/npm/@zxing/library@0.21.3/umd/index.min.js","https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){
    var jobs=[c.add(new Request("./",{cache:"reload"})).catch(function(){}),c.add(new Request("index.html",{cache:"reload"})).catch(function(){}),c.add("manifest.webmanifest").catch(function(){}),c.add("icon-180.png").catch(function(){})];
    LIBS.forEach(function(u){jobs.push(c.add(new Request(u,{mode:"cors"})).catch(function(){}))});
    return Promise.all(jobs);
  }).then(function(){return self.skipWaiting()}));
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==CACHE}).map(function(x){return caches.delete(x)}))}).then(function(){return self.clients.claim()}));
});
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET")return;
  var u=new URL(r.url);
  if(u.origin===location.origin){
    // pages and app files: network first, cache as fallback when offline
    e.respondWith(fetch(r).then(function(res){
      if(res&&res.ok){var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)})}
      return res;
    }).catch(function(){return caches.match(r).then(function(m){return m||caches.match("index.html")||caches.match("./")})}));
    return;
  }
  if(u.hostname==="cdn.jsdelivr.net"){
    // libraries: cache first
    e.respondWith(caches.match(r).then(function(m){return m||fetch(r).then(function(res){
      var cp=res.clone();caches.open(CACHE).then(function(c){c.put(r,cp)});return res;
    })}));
  }
});
