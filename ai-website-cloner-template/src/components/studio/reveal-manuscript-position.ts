export function revealManuscriptPosition(
  target: HTMLTextAreaElement,
  offset: number,
): void {
  const text = target.value;
  const position = Math.max(0, Math.min(Math.trunc(offset), text.length));
  const computed = window.getComputedStyle(target);
  const mirror = document.createElement('div');

  mirror.style.position = 'fixed';
  mirror.style.top = '0';
  mirror.style.left = '-10000px';
  mirror.style.width = `${target.clientWidth}px`;
  mirror.style.height = 'auto';
  mirror.style.margin = '0';
  mirror.style.border = '0';
  mirror.style.boxSizing = 'border-box';
  mirror.style.paddingTop = computed.paddingTop;
  mirror.style.paddingRight = computed.paddingRight;
  mirror.style.paddingBottom = computed.paddingBottom;
  mirror.style.paddingLeft = computed.paddingLeft;
  mirror.style.visibility = 'hidden';
  mirror.style.pointerEvents = 'none';
  mirror.style.whiteSpace = 'pre-wrap';
  mirror.style.fontFamily = computed.fontFamily;
  mirror.style.fontSize = computed.fontSize;
  mirror.style.fontStyle = computed.fontStyle;
  mirror.style.fontWeight = computed.fontWeight;
  mirror.style.fontVariant = computed.fontVariant;
  mirror.style.letterSpacing = computed.letterSpacing;
  mirror.style.lineHeight = computed.lineHeight;
  mirror.style.wordSpacing = computed.wordSpacing;
  mirror.style.textIndent = computed.textIndent;
  mirror.style.textAlign = computed.textAlign;
  mirror.style.textTransform = computed.textTransform;
  mirror.style.wordBreak = computed.wordBreak;
  mirror.style.direction = computed.direction;
  mirror.style.setProperty('overflow-wrap', computed.getPropertyValue('overflow-wrap'));
  mirror.style.setProperty('word-wrap', computed.getPropertyValue('overflow-wrap'));
  mirror.style.setProperty('tab-size', computed.getPropertyValue('tab-size'));
  mirror.style.setProperty('hyphens', computed.getPropertyValue('hyphens'));
  mirror.style.setProperty('font-stretch', computed.getPropertyValue('font-stretch'));

  const prefix = document.createTextNode(text.slice(0, position));
  const marker = document.createElement('span');
  // 零宽后缀保证空白或行首目标也有可测量的标记框。
  marker.appendChild(
    document.createTextNode(`${text.slice(position, position + 1)}\u200b`),
  );

  mirror.appendChild(prefix);
  mirror.appendChild(marker);
  mirror.appendChild(document.createTextNode(text.slice(position + 1)));
  document.body.appendChild(mirror);

  try {
    const markerRect = marker.getBoundingClientRect();
    const mirrorRect = mirror.getBoundingClientRect();
    const markerCenter = markerRect.top - mirrorRect.top + markerRect.height / 2;
    const desiredScrollTop = markerCenter - target.clientHeight / 2;
    const maxScrollTop = Math.max(
      0,
      target.scrollHeight - target.clientHeight,
    );

    target.scrollTop = Math.min(maxScrollTop, Math.max(0, desiredScrollTop));
  } finally {
    mirror.remove();
  }
}