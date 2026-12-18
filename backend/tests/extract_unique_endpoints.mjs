import app from '../src/app.js';

function getUniqueEndpoints(app) {
  const endpointMap = new Map();

  function processLayer(path, layer) {
    if (layer.route) {
      const routePath = (path + (path.endsWith('/') ? '' : '') + (layer.route.path === '/' && path !== '' ? '' : layer.route.path)).replace(/\/+/g, '/');
      const methods = Object.keys(layer.route.methods).filter(m => layer.route.methods[m]);
      methods.forEach(method => {
        const key = `${method.toUpperCase()} ${routePath}`;
        if (!endpointMap.has(key)) {
          const stackHandlers = layer.route.stack.map(s => s.name || 'anonymous');
          endpointMap.set(key, {
            method: method.toUpperCase(),
            path: routePath,
            handlers: stackHandlers
          });
        }
      });
    } else if (layer.name === 'router' && layer.handle.stack) {
      let routerPath = '';
      if (layer.regexp) {
        const match = layer.regexp.source
          .replace('^\\', '')
          .replace('\\/?(?=\\/|$)', '')
          .replace('?(?=\\/|$)', '')
          .replace(/\\\//g, '/')
          .replace(/^\^/, '')
          .replace(/\$$/, '');
        routerPath = match;
      }
      layer.handle.stack.forEach(s => {
        processLayer(routerPath, s);
      });
    }
  }

  app._router.stack.forEach(s => {
    processLayer('', s);
  });

  return Array.from(endpointMap.values());
}

const endpoints = getUniqueEndpoints(app);
console.log(`Found ${endpoints.length} UNIQUE active Express API endpoints:`);
endpoints.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
endpoints.forEach((ep, i) => {
  console.log(`${(i + 1).toString().padStart(2, ' ')}. [${ep.method.padEnd(6)}] ${ep.path.padEnd(35)} Handlers: ${ep.handlers.join(', ')}`);
});
