// The source is fixed. Never execute code from the inspected page.
function local(url) {
  try {
    const u = new URL(url);
    return ['http:', 'https:'].includes(u.protocol) && ['localhost','127.0.0.1','[::1]'].includes(u.hostname);
  } catch { return false; }
}
if (typeof chrome !== 'undefined') chrome.action.onClicked.addListener(async tab => {
  await chrome.action.setBadgeText({tabId: tab.id,text:''});
  try {
    if (!local(tab.url)) throw Error('Local pages only');
    await chrome.scripting.executeScript({target:{tabId:tab.id},files:['picker.js']});
  } catch { await chrome.action.setBadgeText({tabId:tab.id,text:'OFF'}); }
});
if (typeof module !== 'undefined') module.exports=local;
