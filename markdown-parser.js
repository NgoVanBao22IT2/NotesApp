window.parseMarkdown = function (text) {
  if (!text) return "";

  let html = text
    // Headers
    .replace(/^### (.*$)/gim, "<h3>$1</h3>")
    .replace(/^## (.*$)/gim, "<h2>$1</h2>")
    .replace(/^# (.*$)/gim, "<h1>$1</h1>")

    // Bold
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/__(.*?)__/g, "<strong>$1</strong>")

    // Italic
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/_(.*?)_/g, "<em>$1</em>")

    // Code
    .replace(/`([^`]+)`/g, "<code>$1</code>")

    // Links
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank">$1</a>')

    // Line breaks
    .replace(/\n/g, "<br>");

  // Lists
  html = html.replace(/^\* (.+$)/gim, "<li>$1</li>");
  html = html.replace(/(<li>.*<\/li>)/s, "<ul>$1</ul>");

  html = html.replace(/^\d+\. (.+$)/gim, "<li>$1</li>");

  // Blockquotes
  html = html.replace(/^> (.+$)/gim, "<blockquote>$1</blockquote>");

  // Paragraphs
  html = html.replace(/(<br>\s*){2,}/g, "</p><p>");
  html = "<p>" + html + "</p>";

  return html;
};
