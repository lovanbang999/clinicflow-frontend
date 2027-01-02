/**
 * Prints a page the backend made. It goes into a hidden frame that may not run
 * scripts, so there is no second window that a browser could block.
 */
export function printHtml(html: string): void {
  const frame = document.createElement('iframe');
  frame.setAttribute('sandbox', 'allow-same-origin allow-modals');
  frame.setAttribute('aria-hidden', 'true');
  frame.tabIndex = -1;
  frame.className = 'fixed size-0 border-0';
  frame.srcdoc = html;
  frame.onload = () => {
    const page = frame.contentWindow;
    if (!page) return;
    page.onafterprint = () => frame.remove();
    page.focus();
    page.print();
  };
  document.body.append(frame);
}

/** Prints one part of the page, with the styles it has on the screen. */
export function printElement(element: HTMLElement, pageSize?: string): void {
  const styles = [...document.querySelectorAll('link[rel="stylesheet"], style')]
    .map(({ outerHTML }) => outerHTML)
    .join('');
  const page = pageSize ? `<style>@page { size: ${pageSize}; margin: 0 }</style>` : '';
  const { lang, className } = document.documentElement;
  printHtml(
    `<!doctype html><html lang="${lang}" class="${className}" data-theme="light"><head><base href="${location.origin}/">${styles}${page}</head><body>${element.outerHTML}</body></html>`,
  );
}
