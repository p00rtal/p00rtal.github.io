// Optional: a copy button above each command or code block. The pages read the same without it.
if (navigator.clipboard) {
  for (const pre of document.querySelectorAll('pre[data-lang]:not(.out)')) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'copy';
    b.textContent = 'copy';
    b.addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(pre.textContent);
        b.textContent = 'copied';
      } catch {
        b.textContent = 'select and copy by hand';
      }
      setTimeout(() => { b.textContent = 'copy'; }, 2000);
    });
    pre.before(b);
  }
}
