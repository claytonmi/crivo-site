// Crivo: site de apresentação. Lê o versao.json (o mesmo que o app consulta) para mostrar a versão
// atual e o link de download, e o novidades.json para a página de novidades.
(function () {
  "use strict";

  function dataBr(iso) {
    if (!iso) return "";
    var p = iso.split("-");
    return p.length === 3 ? p[2] + "/" + p[1] + "/" + p[0] : iso;
  }

  function tamanhoMb(bytes) {
    return bytes > 0 ? (bytes / 1048576).toFixed(1).replace(".", ",") + " MB" : "";
  }

  function lerJson(arquivo) {
    return fetch(arquivo + "?t=" + Date.now(), { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error(arquivo + ": " + r.status);
      return r.json();
    });
  }

  function el(tag, classe, texto) {
    var e = document.createElement(tag);
    if (classe) e.className = classe;
    if (texto != null) e.textContent = texto;
    return e;
  }

  // Versão atual e download
  var temDownload = document.querySelector("[data-download-link]");
  var linhaVersao = document.querySelector("[data-versao-atual]");
  if (temDownload || linhaVersao) {
    lerJson("versao.json").then(function (v) {
      // só endereço https vira link (nunca "javascript:" ou outro esquema vindo do arquivo)
      var publicado = typeof v.url === "string" && /^https:\/\//.test(v.url);
      if (linhaVersao) {
        linhaVersao.innerHTML = "";
        linhaVersao.append("Versão atual: ");
        linhaVersao.append(el("strong", null, v.versao));
        if (v.data) linhaVersao.append(" · " + dataBr(v.data));
      }
      if (!temDownload) return;
      document.querySelector("[data-download-titulo]").textContent = "Crivo " + v.versao + " para Windows";
      var meta = [dataBr(v.data), tamanhoMb(v.tamanho), "zip com o Java embutido"].filter(Boolean).join(" · ");
      document.querySelector("[data-download-meta]").textContent = publicado
        ? meta
        : "O download público começa na próxima versão. Até lá, peça o zip para quem administra o Crivo.";
      var texto = document.querySelector("[data-download-texto]");
      if (publicado) {
        temDownload.href = v.url;
        temDownload.removeAttribute("aria-disabled");
        texto.textContent = "Baixar a versão " + v.versao;
        if (v.sha256) {
          var h = document.querySelector("[data-download-hash]");
          h.textContent = "SHA-256: " + v.sha256;
          h.hidden = false;
        }
      } else {
        texto.textContent = "Download em breve";
      }
    }).catch(function () {
      if (linhaVersao) linhaVersao.textContent = "";
      var meta = document.querySelector("[data-download-meta]");
      if (meta) meta.textContent = "Não foi possível ler a versão atual agora. Tente de novo em instantes.";
    });
  }

  // Novidades
  var lista = document.querySelector("[data-novidades]");
  if (lista) {
    Promise.all([lerJson("novidades.json"), lerJson("versao.json").catch(function () { return {}; })])
      .then(function (r) {
        var versoes = (r[0].versoes || []).slice();
        var atual = r[1].versao;
        lista.innerHTML = "";
        versoes.forEach(function (v) {
          var art = el("article", "versao surge visivel");
          var cab = el("header");
          cab.append(el("h2", null, "Versão " + v.versao));
          if (v.versao === atual) cab.append(el("span", "etiqueta atual", "Versão atual"));
          if (/^0\./.test(v.versao)) cab.append(el("span", "etiqueta", "Beta"));
          var t = el("time", null, dataBr(v.data));
          t.dateTime = v.data || "";
          cab.append(t);
          art.append(cab);
          var vazio = true;
          [["Novidades", v.novidades], ["Correções", v.correcoes]].forEach(function (g) {
            if (!g[1] || !g[1].length) return;
            vazio = false;
            art.append(el("h3", null, g[0]));
            var ul = el("ul");
            g[1].forEach(function (i) { ul.append(el("li", null, i)); });
            art.append(ul);
          });
          if (vazio) {
            art.append(el("p", "vazio", "As novidades desta versão estão no próprio Crivo, em Ajuda › Release notes."));
          }
          lista.append(art);
        });
      })
      .catch(function () {
        lista.innerHTML = "";
        lista.append(el("p", "vazio", "Não foi possível carregar as novidades agora. Tente de novo em instantes."));
      });
  }

  // Alternar tema dos prints
  document.querySelectorAll(".imagem-tela").forEach(function (bloco) {
    var img = bloco.querySelector("img[data-claro]");
    if (!img) return;
    bloco.querySelectorAll(".alternar-tema button").forEach(function (b) {
      b.addEventListener("click", function () {
        img.src = img.getAttribute("data-" + b.dataset.tema);
        bloco.querySelectorAll(".alternar-tema button").forEach(function (o) {
          o.setAttribute("aria-pressed", String(o === b));
        });
      });
    });
  });

  // Ampliar print ao clicar
  var ampliar = document.querySelector("[data-ampliar]");
  if (ampliar) {
    var grande = ampliar.querySelector("img");
    document.querySelectorAll(".moldura img, .janela img").forEach(function (img) {
      img.addEventListener("click", function () {
        grande.src = img.currentSrc || img.src;
        grande.alt = img.alt;
        ampliar.classList.add("aberto");
      });
    });
    function fechar() { ampliar.classList.remove("aberto"); }
    ampliar.addEventListener("click", fechar);
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") fechar(); });
  }

  // Aparecer ao rolar
  var surgem = document.querySelectorAll(".surge");
  if ("IntersectionObserver" in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("visivel"); obs.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    surgem.forEach(function (s) { obs.observe(s); });
  } else {
    surgem.forEach(function (s) { s.classList.add("visivel"); });
  }
})();
