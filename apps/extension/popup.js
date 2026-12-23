document.getElementById('open-inspector').addEventListener('click', () => {
  chrome.tabs.create({url: chrome.runtime.getURL('index.html#inspector')})
  window.close()
})
