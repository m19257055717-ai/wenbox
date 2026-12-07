// WenBox developer utilities — self-contained, no API key, no upload.
(function () {
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function openBase64() {
    modal("Base64 编解码", `
      <div class="field"><label>输入文本</label><textarea id="b64src" placeholder="输入需要编码或解码的内容…"></textarea></div>
      <div class="actions"><button class="primary" id="b64encode">编码 →</button><button class="secondary" id="b64decode">← 解码</button><button class="secondary" id="b64copy">复制结果</button></div>
      <div class="output" id="b64out">结果会显示在这里</div>
      <p class="hint">支持中文 UTF-8；所有转换均在当前浏览器完成。</p>`, () => {
        let result = "";
        $("#b64encode").onclick = () => {
          try {
            const bytes = new TextEncoder().encode($("#b64src").value);
            let binary = ""; bytes.forEach(b => binary += String.fromCharCode(b));
            result = btoa(binary); $("#b64out").textContent = result;
          } catch (e) { $("#b64out").textContent = "编码失败：" + e.message; }
        };
        $("#b64decode").onclick = () => {
          try {
            const binary = atob($("#b64src").value.trim());
            const bytes = Uint8Array.from(binary, c => c.charCodeAt(0));
            result = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
            $("#b64out").textContent = result;
          } catch (e) { result = ""; $("#b64out").textContent = "解码失败：请检查 Base64 内容是否完整、有效。"; }
        };
        $("#b64copy").onclick = () => result ? copy(result) : note("请先生成结果");
      });
  }

  function openUrlCodec() {
    modal("URL 编解码", `
      <div class="field"><label>输入文本或网址参数</label><textarea id="urlsrc" placeholder="例如：搜索 WenBox 工具箱"></textarea></div>
      <div class="actions"><button class="primary" id="urlencode">编码 →</button><button class="secondary" id="urldecode">← 解码</button><button class="secondary" id="urlcopy">复制结果</button></div>
      <div class="output" id="urlout">结果会显示在这里</div>
      <p class="hint">使用 encodeURIComponent / decodeURIComponent，适合编码 URL 参数中的中文和特殊字符。</p>`, () => {
        let result = "";
        $("#urlencode").onclick = () => { result = encodeURIComponent($("#urlsrc").value); $("#urlout").textContent = result; };
        $("#urldecode").onclick = () => {
          try { result = decodeURIComponent($("#urlsrc").value.trim()); $("#urlout").textContent = result; }
          catch (_) { result = ""; $("#urlout").textContent = "解码失败：请检查百分号编码是否完整。"; }
        };
        $("#urlcopy").onclick = () => result ? copy(result) : note("请先生成结果");
      });
  }

  function renderMarkdown(src) {
    const lines = src.replace(/\r\n?/g, "\n").split("\n");
    let html = [], inList = false, inQuote = false;
    const inline = (s) => esc(s)
      .replace(/\x60([^\x60]+)\x60/g, "<code>$1</code>")
      .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
      .replace(/\*([^*]+)\*/g, "<em>$1</em>")
      .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');
    const closeList = () => { if (inList) { html.push("</ul>"); inList = false; } };
    const closeQuote = () => { if (inQuote) { html.push("</blockquote>"); inQuote = false; } };
    for (const line of lines) {
      const s = line.trim();
      if (!s) { closeList(); closeQuote(); continue; }
      const h = s.match(/^(#{1,3})\s+(.+)$/);
      const li = s.match(/^[-*+]\s+(.+)$/);
      if (h) { closeList(); closeQuote(); const n = h[1].length; html.push(`<h${n}>${inline(h[2])}</h${n}>`); }
      else if (li) { closeQuote(); if (!inList) { html.push("<ul>"); inList = true; } html.push(`<li>${inline(li[1])}</li>`); }
      else if (s.startsWith("&gt; ") || s.startsWith("&gt;")) { closeList(); if (!inQuote) { html.push("<blockquote>"); inQuote = true; } html.push(`<p>${inline(s.replace(/^&gt;\s?/, ""))}</p>`); }
      else { closeList(); closeQuote(); html.push(`<p>${inline(s)}</p>`); }
    }
    closeList(); closeQuote();
    return html.join("\n");
  }

  function openMarkdown() {
    modal("Markdown 预览", `
      <div class="field"><label>Markdown 内容</label><textarea id="mdsrc" style="min-height:170px" placeholder="# WenBox\n\n输入 **Markdown** 内容…"></textarea></div>
      <div class="actions"><button class="primary" id="mdpreview">更新预览</button><button class="secondary" id="mdcopy">复制 HTML</button><button class="secondary" id="mdsample">示例</button></div>
      <div id="mdout" class="output" style="background:#fff;min-height:130px;white-space:normal;line-height:1.7"></div>
      <p class="hint">支持标题、段落、粗体、斜体、行内代码、无序列表、引用和 http/https 链接。预览仅在本地生成。</p>`, () => {
        const sample = "# WenBox\n\n这是一个 **Markdown 预览** 示例。\n\n- 简单易用\n- 免费在线\n- 本地处理\n\n> ALL YOUR TOOLS. ONE BOX.";
        let html = "";
        $("#mdpreview").onclick = () => { html = renderMarkdown($("#mdsrc").value); $("#mdout").innerHTML = html; };
        $("#mdcopy").onclick = () => html ? copy(html) : note("请先更新预览");
        $("#mdsample").onclick = () => { $("#mdsrc").value = sample; $("#mdpreview").click(); };
        $("#mdsample").click();
      });
  }

  const extraOpen = { base64: openBase64, urlcodec: openUrlCodec, markdown: openMarkdown };
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-tool]");
    if (el && extraOpen[el.dataset.tool]) { e.preventDefault(); e.stopImmediatePropagation(); extraOpen[el.dataset.tool](); }
  }, true);

  const oldSearch = window.search;
  function extendedSearch() {
    const q = $("#search").value.trim().toLowerCase();
    const keys = [
      [["base64", "base 64", "编码", "解码"], "base64"],
      [["url", "网址编码", "url编码", "url解码"], "urlcodec"],
      [["markdown", "md预览", "md编辑", "md"], "markdown"]
    ];
    const hit = keys.find(([words]) => words.some(w => q.includes(w)));
    if (hit) extraOpen[hit[1]]();
    else if (typeof oldSearch === "function") oldSearch();
  }
  $("#searchBtn").onclick = extendedSearch;
  $("#search").onkeydown = e => { if (e.key === "Enter") extendedSearch(); };
})();
