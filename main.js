/* Lyons Bespoke — nav, scroll-spy, reveal, lightbox, review + Instagram embeds */
(function () {
  "use strict";

  /* ---- Site config: edit these two to switch on the live embeds ----
     featurableId   : widget id from featurable.com (Google reviews, set min rating to 4★)
     instagramPosts : full URLs of Instagram posts/reels to show, newest first,
                      e.g. "https://www.instagram.com/p/AbCdEfGhIjK/"            */
  var CONFIG = {
    featurableId: "",
    beholdFeedUrl: "",     // e.g. "https://feeds.behold.so/XXXX" — shows your latest 5 Instagram posts
    instagramPosts: []     // optional: specific post URLs to embed instead
  };

  function loadScript(src) {
    var s = document.createElement("script");
    s.src = src; s.async = true; document.body.appendChild(s);
  }

  /* ---- Google reviews (Featurable) ---- */
  var reviews = document.querySelector("[data-reviews]");
  if (reviews && CONFIG.featurableId) {
    reviews.innerHTML = '<div id="featurable-' + CONFIG.featurableId + '" data-featurable-async></div>';
    loadScript("https://featurable.com/assets/bundle.js");
  }

  /* ---- Instagram post embeds ---- */
  var ig = document.querySelector("[data-instagram]");
  if (ig && CONFIG.beholdFeedUrl) {
    fetch(CONFIG.beholdFeedUrl).then(function (r) { return r.json(); }).then(function (data) {
      var posts = (data.posts || data || []).slice(0, 5);
      if (!posts.length) return;
      ig.innerHTML = "";
      posts.forEach(function (p) {
        var sz = (p.sizes && (p.sizes.medium || p.sizes.large)) || {};
        var img = sz.mediaUrl || p.thumbnailUrl || p.mediaUrl;
        var a = document.createElement("a");
        a.className = "ig-post"; a.href = p.permalink; a.target = "_blank"; a.rel = "noopener";
        var im = document.createElement("img");
        im.src = img; im.loading = "lazy"; im.alt = (p.caption || "Instagram post").slice(0, 120);
        a.appendChild(im);
        if (p.caption) { var c = document.createElement("span"); c.className = "ig-post__cap"; c.textContent = p.caption; a.appendChild(c); }
        ig.appendChild(a);
      });
    }).catch(function () { /* keep the follow link */ });
  } else if (ig && CONFIG.instagramPosts.length) {
    ig.innerHTML = ""; ig.className = "ig-grid";
    CONFIG.instagramPosts.forEach(function (url) {
      var bq = document.createElement("blockquote");
      bq.className = "instagram-media";
      bq.setAttribute("data-instgrm-permalink", url);
      bq.setAttribute("data-instgrm-version", "14");
      var a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "View this post on Instagram";
      bq.appendChild(a); ig.appendChild(bq);
    });
    loadScript("https://www.instagram.com/embed.js");
  }

  /* ---- Mobile navigation ---- */
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav__toggle");
  if (toggle && header) {
    toggle.addEventListener("click", function () {
      var open = header.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    header.querySelectorAll(".nav__links a").forEach(function (a) {
      a.addEventListener("click", function () {
        header.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---- Galleries: built from data/gallery.json (edited by the /admin uploader) ---- */
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function tileHtml(p, extra) {
    return '<button class="tile" type="button" data-lightbox data-full="' + esc(p.src) + '" data-cap="' + esc(p.cap || "") + '"' + (extra || "") + '>' +
      '<img src="' + esc(p.src) + '" alt="' + esc(p.alt || p.cap || "Project by Lyons Bespoke") + '" loading="lazy" decoding="async">' +
      (p.cap ? '<span class="tile__cap">' + esc(p.cap) + '</span>' : "") + '</button>';
  }
  function renderGalleries(data) {
    document.querySelectorAll("[data-gallery]").forEach(function (mount) {
      var sec = (data.sections || {})[mount.getAttribute("data-gallery")];
      if (!sec) return;
      var html = "", jobs = (sec.jobs || []).filter(function (j) { return j.photos && j.photos.length; });
      function jobHtml(job) {
        return '<div class="job' + (job.pinned ? " job--pinned" : "") + ' reveal"><h3 class="job-title">' + esc(job.title) +
          (job.sub ? "<span>" + esc(job.sub) + "</span>" : "") + (job.pinned ? '<em class="job-flag">Featured project</em>' : "") +
          '</h3><div class="masonry">' + job.photos.map(function (p) { return tileHtml(p); }).join("") + "</div></div>";
      }
      // pinned (featured) projects first, then the general photos, then the remaining projects
      jobs.filter(function (j) { return j.pinned; }).forEach(function (j) { html += jobHtml(j); });
      if (sec.featured && sec.featured.length) {
        html += '<div class="masonry reveal"' + (jobs.some(function (j) { return j.pinned; }) ? ' style="margin-top:clamp(28px,4vw,40px)"' : "") + '>' + sec.featured.map(function (p) { return tileHtml(p); }).join("") + "</div>";
      }
      jobs.filter(function (j) { return !j.pinned; }).forEach(function (j) { html += jobHtml(j); });
      mount.innerHTML = html;
    });
  }

  /* ---- Home page "Our work": a filterable preview (full galleries are on the service pages) ---- */
  var WORK_CATS = ["kitchens", "bathrooms", "joinery", "roofing"];
  var WORK_NAMES = { kitchens: "kitchens", bathrooms: "bathrooms", joinery: "joinery", roofing: "specialist work" };
  function renderWork(data) {
    var mount = document.querySelector("[data-work]");
    if (!mount || !data) return;
    var html = "";
    WORK_CATS.forEach(function (cat) {
      var sec = (data.sections || {})[cat]; if (!sec) return;
      var pinned = [], first = [], rest = [];
      (sec.jobs || []).forEach(function (j) { if (j.pinned) (j.photos || []).forEach(function (p) { pinned.push(p); }); });
      (sec.featured || []).forEach(function (p) { first.push(p); });
      (sec.jobs || []).forEach(function (j) { if (!j.pinned) (j.photos || []).forEach(function (p, i) { (i === 0 ? first : rest).push(p); }); });
      pinned.concat(first, rest).slice(0, 8).forEach(function (p, i) {
        html += tileHtml(p, ' data-cat="' + cat + '" data-i="' + i + '"');
      });
    });
    mount.innerHTML = html;
    var filters = document.querySelector("[data-work-filters]");
    var more = document.querySelector("[data-work-more]");
    function apply(f) {
      mount.querySelectorAll(".tile").forEach(function (t) {
        var show = f === "all" ? Number(t.getAttribute("data-i")) < 2 : t.getAttribute("data-cat") === f;
        t.hidden = !show;
      });
      filters.querySelectorAll(".filter").forEach(function (b) {
        var on = b.getAttribute("data-filter") === f;
        b.classList.toggle("is-active", on); b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (f === "all") { more.hidden = true; }
      else { more.hidden = false; more.href = f + ".html"; more.innerHTML = "See all " + WORK_NAMES[f] + " &rarr;"; }
    }
    filters.hidden = false;
    filters.addEventListener("click", function (e) {
      var b = e.target.closest(".filter"); if (b) apply(b.getAttribute("data-filter"));
    });
    apply("all");
  }

  /* ---- Reviews: cards from data/reviews.json, or the Featurable widget if configured ---- */
  function renderReviews(data) {
    var list = ((data && data.reviews) || []).filter(function (r) { return r && r.text; });
    if (!reviews || !list.length || CONFIG.featurableId) return;
    reviews.innerHTML = '<div class="review-cards">' + list.map(function (r) {
      return '<figure class="review-card reveal"><div class="review-card__stars" aria-label="5 out of 5 stars">&#9733;&#9733;&#9733;&#9733;&#9733;</div>' +
        '<blockquote>' + esc(r.text) + '</blockquote>' +
        '<figcaption>' + esc(r.name || "Google reviewer") + ' <span>· via Google</span></figcaption></figure>';
    }).join("") + "</div>";
  }

  function initReveal() {
    var reveals = document.querySelectorAll(".reveal:not(.is-visible)");
    if ("IntersectionObserver" in window && reveals.length) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add("is-visible"); io.unobserve(e.target); }
        });
      }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
      reveals.forEach(function (el) { io.observe(el); });
    } else {
      reveals.forEach(function (el) { el.classList.add("is-visible"); });
    }
  }

  /* ---- Lightbox: delegated, so it works for tiles added later and respects the active filter ---- */
  function initLightbox() {
    if (!document.querySelector("[data-lightbox]")) return;
    var items = [], current = 0, opener = null;
    var box = document.createElement("div");
    box.className = "lightbox";
    box.setAttribute("role", "dialog");
    box.setAttribute("aria-modal", "true");
    box.setAttribute("aria-label", "Image viewer");
    box.innerHTML =
      '<button class="lightbox__btn lightbox__close" aria-label="Close">&times;</button>' +
      '<button class="lightbox__btn lightbox__prev" aria-label="Previous photo">&#8249;</button>' +
      '<img alt="">' +
      '<button class="lightbox__btn lightbox__next" aria-label="Next photo">&#8250;</button>' +
      '<div class="lightbox__cap" aria-live="polite"></div>';
    document.body.appendChild(box);
    var imgEl = box.querySelector("img"), capEl = box.querySelector(".lightbox__cap"), closeBtn = box.querySelector(".lightbox__close");

    function show(i) {
      current = (i + items.length) % items.length;
      imgEl.src = items[current].src; imgEl.alt = items[current].cap; capEl.textContent = items[current].cap;
    }
    function open(tile) {
      var tiles = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]")).filter(function (t) { return !t.hidden && t.offsetParent !== null; });
      items = tiles.map(function (t) { return { src: t.getAttribute("data-full") || t.querySelector("img").src, cap: t.getAttribute("data-cap") || "" }; });
      opener = tile; show(Math.max(0, tiles.indexOf(tile)));
      box.classList.add("is-open"); document.body.style.overflow = "hidden"; closeBtn.focus();
    }
    function close() { box.classList.remove("is-open"); document.body.style.overflow = ""; if (opener) opener.focus(); }

    document.addEventListener("click", function (e) {
      var t = e.target.closest && e.target.closest("[data-lightbox]"); if (t) open(t);
    });
    closeBtn.addEventListener("click", close);
    box.querySelector(".lightbox__prev").addEventListener("click", function () { show(current - 1); });
    box.querySelector(".lightbox__next").addEventListener("click", function () { show(current + 1); });
    box.addEventListener("click", function (e) { if (e.target === box) close(); });
    document.addEventListener("keydown", function (e) {
      if (!box.classList.contains("is-open")) return;
      if (e.key === "Escape") close();
      else if (e.key === "ArrowLeft") show(current - 1);
      else if (e.key === "ArrowRight") show(current + 1);
      else if (e.key === "Tab") {
        var f = box.querySelectorAll("button"), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    var x0 = null;
    box.addEventListener("touchstart", function (e) { x0 = e.touches[0].clientX; }, { passive: true });
    box.addEventListener("touchend", function (e) {
      if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  /* "Latest work": photos added through Pages CMS (data/recent.json).
     Phone photos are big, so they're shrunk on the fly by the free wsrv.nl image proxy. */
  function resized(src, w) {
    var abs = new URL(src.replace(/^\//, ""), location.href).href;
    return "https://wsrv.nl/?url=" + encodeURIComponent(abs) + "&w=" + w + "&q=80&output=jpg&we";
  }
  function renderRecent(data) {
    var photos = ((data && data.photos) || []).filter(Boolean);
    var mount = document.querySelector("[data-recent]");
    if (!mount || !photos.length) return;
    mount.innerHTML = photos.slice().reverse().map(function (src) {
      return '<button class="tile" type="button" data-lightbox data-full="' + esc(resized(src, 1600)) + '" data-cap="">' +
        '<img src="' + esc(resized(src, 800)) + '" alt="Recent work by Lyons Bespoke" loading="lazy" onerror="this.onerror=null;this.src=\'' + esc(src) + '\'">' +
        '</button>';
    }).join("");
    document.getElementById("gallery").hidden = false;
    var nav = document.querySelector("[data-nav-gallery]"); if (nav) nav.hidden = false;
  }
  function getJson(url) { return fetch(url, { cache: "no-cache" }).then(function (r) { return r.json(); }).catch(function () { return null; }); }

  Promise.all([getJson("data/gallery.json"), getJson("data/recent.json"), getJson("data/reviews.json")]).then(function (res) {
    if (res[0]) { renderGalleries(res[0]); renderWork(res[0]); }
    renderRecent(res[1]);
    renderReviews(res[2]);
    initReveal(); initLightbox();
  });

  /* ---- Evolving header: condense on scroll, highlight current section, progress bar ---- */
  var links = Array.prototype.slice.call(document.querySelectorAll('.nav__links a[href^="#"]:not(.btn)'));
  var spy = Array.prototype.slice.call(document.querySelectorAll("[data-spy][id]"));
  var bar = document.querySelector(".scroll-progress span");
  var ticking = false;
  function onScroll() {
    ticking = false;
    var y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 40);
    var max = document.documentElement.scrollHeight - window.innerHeight;
    if (bar && max > 0) bar.style.transform = "scaleX(" + Math.min(1, y / max) + ")";
    if (!links.length) return;
    // current section = the visible one whose top is furthest down but still above the probe line
    var probe = y + window.innerHeight * 0.35, cur = null, best = -1;
    spy.forEach(function (s) { if (!s.hidden && s.offsetTop <= probe && s.offsetTop > best) { best = s.offsetTop; cur = s.id; } });
    if (window.innerHeight + y >= document.documentElement.scrollHeight - 4) cur = "contact";
    links.forEach(function (a) { a.classList.toggle("is-active", cur !== null && a.getAttribute("href") === "#" + cur); });
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  /* ---- Footer year ---- */
  var y = document.querySelector("[data-year]");
  if (y) y.textContent = new Date().getFullYear();
})();
