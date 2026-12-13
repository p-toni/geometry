const launch = location.pathname === '/' ? import('./house/field.js') : import('./house/boot')
void launch.catch(() => {
  const root = document.getElementById('root')
  if (root) root.innerHTML = '<p>This page could not load. <a href="">Retry</a> or <a href="/index">visit the index</a>.</p>'
})
