// Create context menu when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  chrome.contextMenus.create({
    id: 'saveVideoAsGif',
    title: 'Save Video as GIF',
    contexts: ['video']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'saveVideoAsGif') {
    // Send message to content script to handle the conversion
    chrome.tabs.sendMessage(tab.id, {
      action: 'convertVideoToGif',
      videoUrl: info.srcUrl
    }).catch(error => {
      console.error('Error sending message to content script:', error);
    });
  }
});