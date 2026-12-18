import app from '../src/app.js';

function getRoutes(app) {
  const routes = [];

  function print(path, layer) {
    if (layer.route) {
      layer.route.stack.forEach(s => {
        routes.push({
          method: s.method.toUpperCase(),
          path: (path + (path.endsWith('/') ? '' : '') + (layer.route.path === '/' && path !== '' ? '' : layer.route.path)).replace(/\/+/g, '/')
        });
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
        print(routerPath, s);
      });
    }
  }

  app._router.stack.forEach(s => {
    print('', s);
  });

  return routes;
}

const allRoutes = getRoutes(app);
console.log(`Discovered ${allRoutes.length} registered Express endpoints:`);
allRoutes.sort((a, b) => a.path.localeCompare(b.path) || a.method.localeCompare(b.method));
allRoutes.forEach((r, idx) => {
  console.log(`${idx + 1}. [${r.method}] ${r.path}`);
});
