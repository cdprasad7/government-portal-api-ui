// Browser extensions can mark server-rendered nodes before React hydrates them.
// Limit cleanup to the observed markers during initial document loading.
function clearMarkers(node: Element) {
  node.removeAttribute("bis_skin_checked");
  node.removeAttribute("bis_register");
  if (node === document.body || node === document.documentElement) {
    for (const key of node.getAttributeNames()) {
      if (/^__processed_[a-f0-9-]{36}__$/i.test(key)) node.removeAttribute(key);
    }
  }
}

function cleanDocument() {
  clearMarkers(document.documentElement);
  if (document.body) clearMarkers(document.body);
  document.querySelectorAll("[bis_skin_checked],[bis_register]").forEach(clearMarkers);
}

cleanDocument();
if (document.readyState !== "complete") {
  const observer = new MutationObserver(changes => {
    for (const change of changes) {
      if (change.type === "attributes" && change.target instanceof Element &&
          change.target.hasAttribute(change.attributeName!)) clearMarkers(change.target);
    }
  });
  observer.observe(document.documentElement, {
    subtree: true, attributes: true, attributeFilter: ["bis_skin_checked", "bis_register"]
  });
  window.addEventListener("load", () => {
    observer.disconnect();
    cleanDocument();
  }, { once: true });
}
