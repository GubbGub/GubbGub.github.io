/*
  Turns projects-data.js into the cards on projects.html.
  LEARN: same "rendering" idea as monthly.js: data in, HTML out.
*/
(function () {
  var groups = window.PROJECTS || [];
  var box = document.getElementById("all-projects");
  if (!box) return;

  function esc(text) {
    return String(text)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  // LEARN: links that start with "http" go to another site, so they open in a new tab.
  function link(l) {
    var external = /^https?:/.test(l[1]);
    return '<a href="' + esc(l[1]) + '"' + (external ? ' target="_blank" rel="noopener"' : '') + '>' +
      esc(l[0]) + '&nbsp;→</a>';
  }

  function media(p) {
    if (p.video) {
      return '<video class="proj-media" controls preload="metadata" playsinline poster="' + esc(p.video.poster) + '">' +
        '<source src="' + esc(p.video.src) + '" type="video/mp4"></video>';
    }
    if (p.image) {
      return '<img class="proj-media" src="' + esc(p.image.src) + '" alt="' + esc(p.image.alt) + '" loading="lazy">';
    }
    return "";
  }

  function card(p) {
    var status = p.status
      ? '<span class="status' + (p.status === "In progress" ? " active" : "") + '">' + esc(p.status) + '</span>'
      : "";
    return '' +
      '<article class="card project proj' + (p.video || p.image ? ' has-media' : '') + '">' +
        media(p) +
        '<div class="proj-body">' +
          (status ? '<div class="project-top">' + status + '</div>' : '') +
          '<h3>' + esc(p.title) + '</h3>' +
          '<p>' + esc(p.about) + '</p>' +
          (p.note ? '<p class="proj-note">' + esc(p.note) + '</p>' : '') +
          (p.stack ? '<ul class="stack">' + p.stack.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join("") + '</ul>' : '') +
          '<div class="links">' + p.links.map(link).join("") + '</div>' +
        '</div>' +
      '</article>';
  }

  box.innerHTML = groups.map(function (g) {
    return '<section class="proj-group">' +
      '<h2 class="proj-group-title">' + esc(g.group) + '</h2>' +
      '<div class="proj-grid">' + g.items.map(card).join("") + '</div>' +
    '</section>';
  }).join("");
})();
