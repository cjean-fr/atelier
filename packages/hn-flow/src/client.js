import { streamInto } from "@vincle/flow/client";

// "N replies" loads in place; without JS, or on any failure, the link navigates as usual.
addEventListener("click", async (e) => {
  const a = e.target.closest?.("a[data-replies]");
  if (
    !a ||
    e.defaultPrevented ||
    e.button ||
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey
  )
    return;
  e.preventDefault();
  // The attribute is the link's "not loaded yet": taking it is what makes a link load once,
  // a second click in the same tick included. Afterwards it is an ordinary link.
  const url = a.dataset.replies;
  delete a.dataset.replies;
  try {
    await streamInto(a.closest("p"), await fetch(url), "afterend");
  } catch {
    location.href = a.href;
  }
});
