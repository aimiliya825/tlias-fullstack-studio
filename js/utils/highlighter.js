(function () {
  window.TLIAS = window.TLIAS || { chapters: [] };

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  const PUA = ['\uE100','\uE101','\uE102','\uE103','\uE104','\uE105','\uE106','\uE107','\uE108','\uE109'];
  function makePh(idx) {
    return '\uE000' + String(idx).split('').map((d) => PUA[Number(d)]).join('') + '\uE001';
  }
  function restorePh(str, tokens) {
    return str.replace(/\uE000([\uE100-\uE109]+)\uE001/g, (_, seq) => {
      let n = '';
      for (let i = 0; i < seq.length; i++) n += String(seq.charCodeAt(i) - 0xe100);
      return tokens[Number(n)];
    });
  }

  function highlightClike(code, kwRegex, extraFn) {
    const tokens = [];
    const stash = (html) => { tokens.push(html); return makePh(tokens.length - 1); };
    let s = escapeHtml(code);
    s = s.replace(/\/\*[\s\S]*?\*\//g, (m) => stash(`<span class="tok-comment">${m}</span>`));
    s = s.replace(/\/\/[^\n]*/g, (m) => stash(`<span class="tok-comment">${m}</span>`));
    s = s.replace(/`(?:\\.|[^`])*`/g, (m) => stash(`<span class="tok-str">${m}</span>`));
    s = s.replace(/"(?:\\.|[^"\\\n])*"/g, (m) => stash(`<span class="tok-str">${m}</span>`));
    s = s.replace(/'(?:\\.|[^'\\\n])*'/g, (m) => stash(`<span class="tok-str">${m}</span>`));
    if (extraFn) s = extraFn(s, stash);
    s = s.replace(kwRegex, (m) => stash(`<span class="tok-kw">${m}</span>`));
    s = s.replace(/\b\d+(?:\.\d+)?[LlFfDd]?\b/g, (m) => stash(`<span class="tok-num">${m}</span>`));
    s = s.replace(/\b[A-Z][A-Za-z0-9_]*\b/g, (m) => stash(`<span class="tok-type">${m}</span>`));
    return restorePh(s, tokens);
  }

  function highlightSql(code) {
    const tokens = [];
    const stash = (html) => { tokens.push(html); return makePh(tokens.length - 1); };
    let s = escapeHtml(code);
    s = s.replace(/--[^\n]*/g, (m) => stash(`<span class="tok-comment">${m}</span>`));
    s = s.replace(/'(?:\\.|[^'\\\n])*'/g, (m) => stash(`<span class="tok-str">${m}</span>`));
    s = s.replace(/#\{[^}]+\}|\$\{[^}]+\}/g, (m) => stash(`<span class="tok-anno">${m}</span>`));
    const sqlKw = /\b(SELECT|FROM|WHERE|INSERT|INTO|VALUES|UPDATE|SET|DELETE|CREATE|TABLE|PRIMARY|KEY|AUTO_INCREMENT|NOT|NULL|UNIQUE|DEFAULT|COMMENT|UNSIGNED|INT|TINYINT|SMALLINT|VARCHAR|CHAR|DATE|DATETIME|TEXT|LEFT|INNER|RIGHT|JOIN|ON|AND|OR|IN|BETWEEN|LIKE|CONCAT|GROUP|BY|HAVING|ORDER|ASC|DESC|LIMIT|COUNT|CASE|WHEN|THEN|ELSE|END|AS|NOW|IF|EXISTS|DROP|INDEX)\b/gi;
    s = s.replace(sqlKw, (m) => stash(`<span class="tok-kw">${m}</span>`));
    s = s.replace(/\b\d+\b/g, (m) => stash(`<span class="tok-num">${m}</span>`));
    return restorePh(s, tokens);
  }

  function highlightXml(code) {
    const tokens = [];
    const stash = (html) => { tokens.push(html); return makePh(tokens.length - 1); };
    let s = escapeHtml(code);
    s = s.replace(/&lt;!--[\s\S]*?--&gt;/g, (m) => stash(`<span class="tok-comment">${m}</span>`));
    s = s.replace(/#\{[^}]+\}|\$\{[^}]+\}/g, (m) => stash(`<span class="tok-key">${m}</span>`));
    s = s.replace(/(&lt;\/?)([A-Za-z0-9_:\-]+)([\s\S]*?)(\/?&gt;)/g, (_, open, tag, attrs, close) => {
      const colored = attrs.replace(/([@:v\-A-Za-z0-9_.]+)=("[^"]*")/g, '<span class="tok-anno">$1</span>=<span class="tok-str">$2</span>');
      return stash(`${open}<span class="tok-tag">${tag}</span>${colored}${close}`);
    });
    return restorePh(s, tokens);
  }

  function highlightLines(code) {
    return escapeHtml(code)
      .split('\n')
      .map((line) => {
        if (/^\s*#/.test(line)) return `<span class="tok-comment">${line}</span>`;
        if (/^\s*(FROM|ENV|WORKDIR|COPY|EXPOSE|ENTRYPOINT|CMD|RUN)\b/.test(line)) {
          return line.replace(/^\s*(FROM|ENV|WORKDIR|COPY|EXPOSE|ENTRYPOINT|CMD|RUN)\b/, '<span class="tok-kw">$1</span>');
        }
        return line.replace(/^(\s*[A-Za-z0-9_.\-]+)(\s*:\s*)(.*)$/, '$1$2<span class="tok-str">$3</span>');
      })
      .join('\n');
  }

  window.TLIAS.highlight = function (code, lang) {
    const l = (lang || 'text').toLowerCase();
    if (l === 'java') {
      const kw = /\b(package|import|public|private|protected|class|interface|enum|extends|implements|static|final|void|return|new|if|else|for|while|try|catch|finally|throw|throws|this|super|boolean|int|long|double|true|false|null)\b/g;
      return highlightClike(code, kw, (s, stash) =>
        s.replace(/@[A-Za-z_][A-Za-z0-9_.]*/g, (m) => stash(`<span class="tok-anno">${m}</span>`))
      );
    }
    if (l === 'js' || l === 'javascript' || l === 'ts') {
      const kw = /\b(import|from|export|default|const|let|var|function|async|await|return|if|else|for|try|catch|new|true|false|null|undefined)\b/g;
      return highlightClike(code, kw);
    }
    if (l === 'sql') return highlightSql(code);
    if (l === 'xml' || l === 'html' || l === 'vue') return highlightXml(code);
    if (l === 'yaml' || l === 'yml' || l === 'dockerfile' || l === 'bash' || l === 'nginx') return highlightLines(code);
    if (l === 'json') {
      const kw = /\b(true|false|null)\b/g;
      return highlightClike(code, kw);
    }
    return escapeHtml(code);
  };

  window.TLIAS.escapeHtml = escapeHtml;
})();
