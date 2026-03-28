type RichTextProps = {
  text: string;
  className?: string;
  inline?: boolean;
};

const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\"/g, "&quot;")
    .replace(/'/g, "&#39;");

const sanitizeAllowedHtml = (value: string) =>
  value
    .replace(/<(?!\/?(strong|em|u|b|i|br|ul|ol|li|p|div|span)\b)[^>]*>/gi, "")
    .replace(/<(strong|em|u|b|i|ul|ol|li)\b[^>]*>/gi, "<$1>")
    .replace(/<(p|div|span)\b[^>]*>/gi, (match, tagName: string) => {
      const alignMatch = match.match(/text-align\s*:\s*(left|center|right|justify)/i);
      if (!alignMatch) {
        return `<${tagName}>`;
      }
      return `<${tagName} style="text-align:${alignMatch[1].toLowerCase()};">`;
    })
    .replace(/<\/?b>/gi, (match) => (match.startsWith("</") ? "</strong>" : "<strong>"))
    .replace(/<\/?i>/gi, (match) => (match.startsWith("</") ? "</em>" : "<em>"))
    .replace(/<br\b[^>]*>/gi, "<br />");

const normalizeNbsp = (value: string) =>
  value
    .replace(/&nbsp;|&#160;|&#xA0;/gi, " ")
    .replace(/\u00A0/g, " ");

const toRichHtml = (value: string) => {
  const normalizedValue = normalizeNbsp(value);
  const containsHtmlTag = /<\/?[a-z][\s\S]*>/i.test(normalizedValue);

  if (containsHtmlTag) {
    return sanitizeAllowedHtml(normalizedValue);
  }

  const escaped = escapeHtml(normalizedValue);
  return escaped
    .replace(/__(.*?)__/g, "<u>$1</u>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/\n/g, "<br />");
};

export function RichText({ text, className, inline = false }: RichTextProps) {
  const mergedClassName = ["rich-text-content", className].filter(Boolean).join(" ");

  if (inline) {
    return <span className={mergedClassName} dangerouslySetInnerHTML={{ __html: toRichHtml(text) }} />;
  }

  return <div className={mergedClassName} dangerouslySetInnerHTML={{ __html: toRichHtml(text) }} />;
}
