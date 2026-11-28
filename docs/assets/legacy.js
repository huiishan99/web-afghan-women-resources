(() => {
  const hash = location.hash.slice(1)
  const link = document.getElementById(hash)
  if (link?.matches('a[data-legacy]')) location.replace(link.href)
})()
