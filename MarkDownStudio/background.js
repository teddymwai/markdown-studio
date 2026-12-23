chrome.action.onClicked.addListener(async () => {
  try {
    await chrome.tabs.create({ url: chrome.runtime.getURL('viewer.html') });
  } catch (error) {
    console.error('MarkDownStudio failed to open workbench tab:', error);
  }
});
