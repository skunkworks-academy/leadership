/* Skunkworks Academy Global Footer — canonical public footer runtime */
(function () {
  "use strict";

  var VERSION = "2026.11.20.1";
  var ROOT_URL = "https://skunkworksacademy.com";
  var STORAGE_KEY = "swa-theme";
  var themeListenerInstalled = false;

  if (window.SkunkworksAcademy && window.SkunkworksAcademy.footerLoaded) return;
  window.SkunkworksAcademy = Object.assign(window.SkunkworksAcademy || {}, {
    footerLoaded: true,
    footerVersion: VERSION
  });

  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback, { once: true });
    } else {
      callback();
    }
  }

  function addStyles() {
    if (document.getElementById("swa-global-footer-styles")) return;

    var style = document.createElement("style");
    style.id = "swa-global-footer-styles";
    style.textContent = [
      ".swa-global-footer,.swa-global-footer *{box-sizing:border-box!important}",
      ".swa-global-footer{--swa-footer-bg:#fff;--swa-footer-text:#000;--swa-footer-muted:#404040;--swa-footer-hover:#f2f2f2;--swa-footer-line:#d0d0d0;--swa-footer-focus:#000;position:relative!important;z-index:20!important;width:100%!important;margin:0!important;padding:18px 28px 16px!important;background:var(--swa-footer-bg)!important;color:var(--swa-footer-text)!important;border:0!important;border-top:1px solid var(--swa-footer-line)!important;font-family:Segoe UI,SegoeUI,system-ui,-apple-system,BlinkMacSystemFont,Arial,sans-serif!important;font-size:14px!important;line-height:1.4!important}",
      ".swa-global-footer a,.swa-global-footer button,.swa-global-footer summary{font:inherit!important}",
      ".swa-global-footer a{color:inherit!important;text-decoration:none!important}",
      ".swa-global-footer a:hover{text-decoration:underline!important;text-underline-offset:3px!important}",
      ".swa-global-footer a:focus-visible,.swa-global-footer button:focus-visible,.swa-global-footer summary:focus-visible{outline:2px solid var(--swa-footer-focus)!important;outline-offset:3px!important}",
      ".swa-global-footer__social.bottom-social{width:100%!important;max-width:1124px!important;margin:0 auto 8px!important;padding:0 0 12px!important;border-bottom:1px solid var(--swa-footer-line)!important}",
      ".swa-global-footer__social .container{display:flex!important;flex-wrap:wrap!important;justify-content:center!important;align-items:center!important;gap:4px 10px!important;width:fit-content!important;max-width:100%!important;margin:0 auto!important;padding:0!important}",
      ".swa-global-footer__social-link{display:inline-flex!important;align-items:center!important;justify-content:center!important;gap:8px!important;min-height:44px!important;min-width:44px!important;max-width:100%!important;padding:8px 10px!important;border:0!important;border-radius:4px!important;background:transparent!important;color:var(--swa-footer-text)!important;text-decoration:none!important;font-weight:400!important;line-height:1.3!important}",
      ".swa-global-footer__social-link:hover{background:var(--swa-footer-hover)!important;text-decoration:none!important}",
      ".swa-global-footer__social-link span{min-width:0!important;white-space:normal!important}",
      ".swa-global-footer__social-icon{display:block!important;width:18px!important;height:18px!important;flex:0 0 18px!important;fill:currentColor!important}",
      ".swa-global-footer__social-link .swa-global-footer__social-icon{color:currentColor!important}",
      ".swa-global-footer__utility{display:flex!important;align-items:center!important;flex-wrap:wrap!important;justify-content:center!important;gap:4px 24px!important;max-width:1124px!important;min-height:44px!important;margin:0 auto 4px!important}",
      ".swa-global-footer__utility-item{display:inline-flex!important;align-items:center!important;gap:9px!important;min-height:32px!important;padding:2px 0!important;color:var(--swa-footer-text)!important;white-space:nowrap!important}",
      ".swa-global-footer__icon{display:inline-flex!important;align-items:center!important;justify-content:center!important;width:18px!important;height:18px!important;flex:0 0 18px!important;color:currentColor!important}",
      ".swa-global-footer__icon svg{display:block!important;width:18px!important;height:18px!important;fill:none!important;stroke:currentColor!important;stroke-width:1.8!important;stroke-linecap:round!important;stroke-linejoin:round!important}",
      ".swa-global-footer__privacy-mark{position:relative!important;width:24px!important;height:15px!important;flex:0 0 24px!important;border:2px solid currentColor!important;border-radius:9px!important;background:transparent!important}",
      ".swa-global-footer__privacy-mark::before{content:\"✓\"!important;position:absolute!important;left:3px!important;top:-6px!important;color:currentColor!important;font-size:13px!important;font-weight:700!important}",
      ".swa-global-footer__privacy-mark::after{content:\"×\"!important;position:absolute!important;right:2px!important;top:-6px!important;color:currentColor!important;font-size:15px!important;font-weight:700!important}",
      ".swa-global-footer__theme{position:relative!important}",
      ".swa-global-footer__theme summary{display:inline-flex!important;align-items:center!important;gap:9px!important;min-height:32px!important;padding:2px 0!important;color:var(--swa-footer-text)!important;cursor:pointer!important;list-style:none!important;user-select:none!important}",
      ".swa-global-footer__theme summary::-webkit-details-marker{display:none!important}",
      ".swa-global-footer__chevron{width:8px!important;height:8px!important;margin-left:1px!important;border-right:1.5px solid currentColor!important;border-bottom:1.5px solid currentColor!important;transform:rotate(45deg) translateY(-2px)!important}",
      ".swa-global-footer__theme[open] .swa-global-footer__chevron{transform:rotate(225deg) translate(-1px,-1px)!important}",
      ".swa-global-footer__theme-menu{position:absolute!important;bottom:calc(100% + 8px)!important;left:-12px!important;display:grid!important;min-width:154px!important;padding:8px!important;background:#fff!important;color:#000!important;border:1px solid #b3b3b3!important;box-shadow:0 8px 24px rgba(0,0,0,.16)!important}",
      ".swa-global-footer__theme-option{width:100%!important;padding:9px 11px!important;border:0!important;background:transparent!important;color:inherit!important;text-align:left!important;cursor:pointer!important}",
      ".swa-global-footer__theme-option:hover,.swa-global-footer__theme-option[aria-pressed=\"true\"]{background:#f2f2f2!important}",
      ".swa-global-footer__legal{display:flex!important;align-items:center!important;justify-content:center!important;flex-wrap:wrap!important;gap:0 20px!important;max-width:1124px!important;margin:0 auto!important;padding:0!important;list-style:none!important}",
      ".swa-global-footer__legal a,.swa-global-footer__copyright{display:inline-flex!important;align-items:center!important;min-height:44px!important;color:var(--swa-footer-text)!important;font-size:13px!important;white-space:nowrap!important}",
      ".swa-global-footer__external{font-size:11px!important;margin-left:3px!important;transform:translateY(-2px)!important}",
      "html[data-swa-theme=\"dark\"] .swa-global-footer,html[data-theme=\"dark\"] .swa-global-footer{--swa-footer-bg:#000;--swa-footer-text:#fff;--swa-footer-muted:#d9d9d9;--swa-footer-hover:#1a1a1a;--swa-footer-line:rgba(255,255,255,.28);--swa-footer-focus:#fff}",
      "html[data-swa-theme=\"dark\"] .swa-global-footer__theme-menu,html[data-theme=\"dark\"] .swa-global-footer__theme-menu{background:#000!important;color:#fff!important;border-color:#666!important}",
      "html[data-swa-theme=\"dark\"] .swa-global-footer__theme-option:hover,html[data-swa-theme=\"dark\"] .swa-global-footer__theme-option[aria-pressed=\"true\"],html[data-theme=\"dark\"] .swa-global-footer__theme-option:hover,html[data-theme=\"dark\"] .swa-global-footer__theme-option[aria-pressed=\"true\"]{background:#1a1a1a!important}",
      "@media(max-width:760px){.swa-global-footer{padding:16px!important}.swa-global-footer__social .container{gap:2px 6px!important}.swa-global-footer__social-link{padding:6px 8px!important}.swa-global-footer__utility{gap:0 18px!important}.swa-global-footer__legal{gap:0 16px!important}.swa-global-footer__legal li:last-child{flex-basis:100%!important;text-align:center!important}.swa-global-footer__legal a,.swa-global-footer__copyright{white-space:normal!important}}",
      ".swa-global-footer[data-skunkworks-footer-mode=\"portal-workspace\"]{display:flex!important;align-items:center!important;justify-content:space-between!important;flex-wrap:wrap!important;gap:10px 24px!important;width:calc(100% - var(--swa-portal-footer-inset-inline-start,0px))!important;margin-inline-start:var(--swa-portal-footer-inset-inline-start,0px)!important;padding:12px clamp(18px,3vw,36px)!important;font-size:13px!important}",
      ".swa-global-footer__workspace-links{display:flex!important;align-items:center!important;flex-wrap:wrap!important;gap:4px 20px!important}.swa-global-footer__workspace-links a{display:inline-flex!important;align-items:center!important;min-height:44px!important}.swa-global-footer[data-skunkworks-footer-mode=\"portal-workspace\"] .swa-global-footer__copyright{font-size:12px!important;white-space:normal!important}",
      "@media(prefers-reduced-motion:reduce){.swa-global-footer *{scroll-behavior:auto!important;transition:none!important}}"
    ].join("\n");
    document.head.appendChild(style);
  }

  function removeLegacyFooters() {
    Array.prototype.slice.call(document.querySelectorAll("body > footer, body > .site-footer, body > [data-site-footer]")).forEach(function (node) {
      if (node.classList.contains("swa-global-footer") || node.hasAttribute("data-sk-preserve-footer")) return;
      if (node.parentNode) node.parentNode.removeChild(node);
    });
  }

  function getSavedTheme() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
    } catch (error) {
      return "system";
    }
  }

  function saveTheme(mode) {
    try {
      window.localStorage.setItem(STORAGE_KEY, mode);
    } catch (error) {
      /* Storage can be blocked by privacy controls. Theme still works for this page. */
    }
  }

  function applyTheme(mode) {
    var root = document.documentElement;

    root.setAttribute("data-swa-theme", mode);

    if (mode === "system") {
      root.removeAttribute("data-theme");
      root.setAttribute("data-swa-theme-managed", "true");
      root.style.colorScheme = "light dark";
    } else {
      root.setAttribute("data-theme", mode);
      root.setAttribute("data-swa-theme-managed", "true");
      root.style.colorScheme = mode;
    }

    Array.prototype.slice.call(document.querySelectorAll(".swa-global-footer__theme-option")).forEach(function (button) {
      button.setAttribute("aria-pressed", String(button.getAttribute("data-theme-value") === mode));
    });

    try {
      window.dispatchEvent(new CustomEvent("skunkworksacademy:theme-change", { detail: { theme: mode } }));
    } catch (error) {
      /* CustomEvent can be unavailable in very old embedded browsers. */
    }
  }

  // Share the existing preference mechanism with the header control.
  window.SkunkworksAcademy.setTheme = function (mode) {
    if (["light", "dark", "system"].indexOf(mode) === -1) return;
    saveTheme(mode);
    applyTheme(mode);
  };

  function externalLink(href, label) {
    var link = document.createElement("a");
    link.href = href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.setAttribute("aria-label", label + " (opens in a new tab)");
    link.appendChild(document.createTextNode(label));
    var mark = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    mark.classList.add("swa-global-footer__external");
    mark.setAttribute("aria-hidden", "true");
    mark.setAttribute("focusable", "false");
    mark.setAttribute("viewBox", "0 0 24 24");
    mark.setAttribute("width", "12");
    mark.setAttribute("height", "12");
    mark.setAttribute("fill", "none");
    mark.setAttribute("stroke", "currentColor");
    mark.setAttribute("stroke-width", "2");
    var arrow = document.createElementNS("http://www.w3.org/2000/svg", "path");
    arrow.setAttribute("d", "M5 19 19 5M5 5h14v14");
    mark.appendChild(arrow);
    link.appendChild(mark);
    return link;
  }

  function standardLink(href, label) {
    var link = document.createElement("a");
    link.href = href;
    link.textContent = label;
    return link;
  }

  function socialIcon(platform) {
    var namespace = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(namespace, "svg");
    var path = document.createElementNS(namespace, "path");
    var paths = {
      linkedin: "M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V8.98h3.42v1.57h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.29ZM5.32 7.41a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12Zm1.78 13.04H3.54V8.98H7.1v11.47ZM22.23 0H1.77C.79 0 0 .77 0 1.72v20.56C0 23.23.79 24 1.77 24h20.46c.98 0 1.77-.77 1.77-1.72V1.72C24 .77 23.21 0 22.23 0Z",
      youtube: "M23.5 6.19a3.02 3.02 0 0 0-2.13-2.14C19.49 3.55 12 3.55 12 3.55s-7.49 0-9.37.5A3.02 3.02 0 0 0 .5 6.19 31.66 31.66 0 0 0 0 12a31.66 31.66 0 0 0 .5 5.81 3.02 3.02 0 0 0 2.13 2.14c1.88.5 9.37.5 9.37.5s7.49 0 9.37-.5a3.02 3.02 0 0 0 2.13-2.14A31.66 31.66 0 0 0 24 12a31.66 31.66 0 0 0-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z",
      facebook: "M24 12.07C24 5.4 18.63 0 12 0S0 5.4 0 12.07C0 18.1 4.39 23.1 10.13 24v-8.44H7.08v-3.49h3.05V9.41c0-3.03 1.79-4.7 4.53-4.7 1.31 0 2.68.24 2.68.24v2.97h-1.51c-1.49 0-1.96.93-1.96 1.89v2.26h3.33l-.53 3.49h-2.8V24C19.61 23.1 24 18.1 24 12.07Z",
      instagram: "M12 2.16c3.2 0 3.58.01 4.85.07 3.27.15 4.8 1.7 4.95 4.95.06 1.27.07 1.65.07 4.82s-.01 3.55-.07 4.82c-.15 3.25-1.68 4.8-4.95 4.95-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07C3.88 21.62 2.35 20.07 2.2 16.82 2.14 15.55 2.13 15.17 2.13 12s.01-3.55.07-4.82C2.35 3.93 3.88 2.38 7.15 2.23 8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 2.68.27.27 2.68.07 7.05.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.2 4.37 2.61 6.78 6.98 6.98C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c4.37-.2 6.78-2.61 6.98-6.98.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95C23.73 2.68 21.32.27 16.95.07 15.67.01 15.26 0 12 0Zm0 5.84A6.16 6.16 0 1 0 12 18.16 6.16 6.16 0 0 0 12 5.84Zm0 10.16A4 4 0 1 1 12 8a4 4 0 0 1 0 8Zm7.85-10.41a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0Z",
      blog: "M4 3h11a5 5 0 0 1 5 5v13H9a5 5 0 0 1-5-5V3Zm3 4v2h9V7H7Zm0 5v2h9v-2H7Zm0 5v2h6v-2H7Z",
      forms: "M6 2h9l5 5v15H6V2Zm8 2v5h5M9 12h8v2H9v-2Zm0 4h8v2H9v-2Zm-2-4h1v2H7v-2Zm0 4h1v2H7v-2Z"
    };

    svg.classList.add("swa-global-footer__social-icon");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "18");
    svg.setAttribute("height", "18");
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    path.setAttribute("d", paths[platform] || paths.blog);
    svg.appendChild(path);
    return svg;
  }

  function socialFollowLink(href, label, platform, openNewTab) {
    var link = document.createElement("a");
    var text = document.createElement("span");
    link.className = "swa-global-footer__social-link";
    link.href = href;
    link.setAttribute("data-platform", platform);
    if (openNewTab) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.setAttribute("aria-label", label + " (opens in a new tab)");
    } else {
      link.setAttribute("aria-label", label);
    }
    text.textContent = label;
    link.appendChild(text);
    link.appendChild(socialIcon(platform));
    return link;
  }

  function isPortalWorkspace() {
    var account = window.SKUNKWORKS_ACADEMY_NAV_ACCOUNT;
    return window.location.hostname.toLowerCase() === "portal.skunkworksacademy.com" &&
      account && account.source === "portal" && account.authenticated === true && account.workspaceNavigation === "sidebar";
  }

  function mountFooter(footer) {
    document.body.appendChild(footer);
    applyTheme(document.documentElement.getAttribute("data-swa-theme") || getSavedTheme());
    if (!themeListenerInstalled && window.matchMedia) {
      themeListenerInstalled = true;
      var preference = window.matchMedia("(prefers-color-scheme: dark)");
      var syncSystemTheme = function () {
        if (document.documentElement.getAttribute("data-swa-theme") === "system") applyTheme("system");
      };
      if (preference.addEventListener) preference.addEventListener("change", syncSystemTheme);
      else if (preference.addListener) preference.addListener(syncSystemTheme);
    }
  }

  function createThemeControl() {
    var theme = document.createElement("details");
    theme.className = "swa-global-footer__theme";
    theme.innerHTML = '<summary><span class="swa-global-footer__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3.5"></circle><path d="M12 2v2M12 20v2M4.93 4.93l1.42 1.42M17.65 17.65l1.42 1.42M2 12h2M20 12h2M4.93 19.07l1.42-1.42M17.65 6.35l1.42-1.42"></path></svg></span><span>Theme</span><span class="swa-global-footer__chevron" aria-hidden="true"></span></summary>';

    var themeMenu = document.createElement("div");
    themeMenu.className = "swa-global-footer__theme-menu";
    [
      ["system", "Use system setting"],
      ["light", "Light"],
      ["dark", "Dark"]
    ].forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "swa-global-footer__theme-option";
      button.setAttribute("data-theme-value", item[0]);
      button.textContent = item[1];
      button.addEventListener("click", function () {
        saveTheme(item[0]);
        applyTheme(item[0]);
        theme.removeAttribute("open");
        theme.querySelector("summary").focus();
      });
      themeMenu.appendChild(button);
    });
    theme.addEventListener("keydown", function (event) {
      if (event.key === "Escape") {
        theme.removeAttribute("open");
        theme.querySelector("summary").focus();
      }
    });
    theme.appendChild(themeMenu);
    return theme;
  }

  function createFooter() {
    if (!document.body) return;
    var mode = isPortalWorkspace() ? "portal-workspace" : "public";
    var existing = document.querySelector(".swa-global-footer");
    if (existing && existing.getAttribute("data-skunkworks-footer-mode") === mode) return;
    if (existing) existing.remove();

    removeLegacyFooters();
    addStyles();

    var footer = document.createElement("footer");
    footer.className = "swa-global-footer";
    footer.setAttribute("data-skunkworks-global-footer", VERSION);
    footer.setAttribute("role", "contentinfo");
    footer.setAttribute("aria-label", "Skunkworks Academy footer");
    footer.setAttribute("data-skunkworks-footer-mode", mode);

    if (mode === "portal-workspace") {
      footer.setAttribute("aria-label", "Academy workspace footer");
      var workspaceLinks = document.createElement("nav");
      workspaceLinks.className = "swa-global-footer__workspace-links";
      workspaceLinks.setAttribute("aria-label", "Workspace support and legal information");
      [[ROOT_URL + "/contact.html", "Support"], [ROOT_URL + "/privacy.html", "Privacy"], [ROOT_URL + "/terms.html", "Terms"]].forEach(function (item) {
        workspaceLinks.appendChild(standardLink(item[0], item[1]));
      });
      var workspaceCopyright = document.createElement("span");
      workspaceCopyright.className = "swa-global-footer__copyright";
      workspaceCopyright.textContent = "© Skunkworks Academy " + new Date().getFullYear();
      workspaceLinks.appendChild(createThemeControl());
      footer.appendChild(workspaceLinks);
      footer.appendChild(workspaceCopyright);
      mountFooter(footer);
      return;
    }

    var social = document.createElement("section");
    social.className = "swa-global-footer__social bottom-social";
    social.setAttribute("aria-label", "Skunkworks Academy channels and social links");
    var socialContainer = document.createElement("div");
    socialContainer.className = "container";
    socialContainer.appendChild(socialFollowLink("https://www.linkedin.com/company/skunkworksacademy", "LinkedIn · Skunkworks Academy", "linkedin", true));
    socialContainer.appendChild(socialFollowLink("https://www.linkedin.com/company/skunkworks-africa", "LinkedIn · Skunkworks Africa", "linkedin", true));
    socialContainer.appendChild(socialFollowLink("https://www.youtube.com/@SkunkworksAcademy", "YouTube", "youtube", true));
    socialContainer.appendChild(socialFollowLink("https://blog.skunkworksacademy.com/", "Blog & Articles", "blog", false));
    socialContainer.appendChild(socialFollowLink("https://www.facebook.com/SkunkworksAcademy/", "Facebook", "facebook", true));
    socialContainer.appendChild(socialFollowLink("https://www.instagram.com/skunkworks.academy/", "Instagram", "instagram", true));
    socialContainer.appendChild(socialFollowLink("https://www.skunkworksacademy.com/forms/", "Forms", "forms", false));
    social.appendChild(socialContainer);
    footer.appendChild(social);

    var utility = document.createElement("div");
    utility.className = "swa-global-footer__utility";

    var language = document.createElement("span");
    language.className = "swa-global-footer__utility-item";
    language.innerHTML = '<span class="swa-global-footer__icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"></circle><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"></path></svg></span><span>English (South Africa)</span>';
    utility.appendChild(language);

    var privacy = standardLink(ROOT_URL + "/cookie-policy.html", "Your Privacy Choices");
    privacy.className = "swa-global-footer__utility-item";
    var privacyMark = document.createElement("span");
    privacyMark.className = "swa-global-footer__privacy-mark";
    privacyMark.setAttribute("aria-hidden", "true");
    privacy.insertBefore(privacyMark, privacy.firstChild);
    utility.appendChild(privacy);

    var theme = createThemeControl();
    utility.appendChild(theme);
    footer.appendChild(utility);

    var legal = document.createElement("ul");
    legal.className = "swa-global-footer__legal";
    legal.setAttribute("aria-label", "Legal and company links");

    [
      ["standard", ROOT_URL + "/about.html", "About"],
      ["external", "https://blog.skunkworksacademy.com/", "Blog"],
      ["external", "https://github.com/skunkworks-academy", "Contribute"],
      ["standard", ROOT_URL + "/privacy.html", "Privacy"],
      ["standard", ROOT_URL + "/cookie-policy.html", "Cookie Policy"],
      ["standard", ROOT_URL + "/terms.html", "Terms of Use"],
      ["standard", ROOT_URL + "/editorial-policy.html", "Editorial Policy"],
      ["standard", ROOT_URL + "/advertising-disclosure.html", "Advertising Disclosure"],
      ["standard", ROOT_URL + "/contact.html", "Contact"]
    ].forEach(function (item) {
      var li = document.createElement("li");
      li.appendChild(item[0] === "external" ? externalLink(item[1], item[2]) : standardLink(item[1], item[2]));
      legal.appendChild(li);
    });

    var copyrightItem = document.createElement("li");
    var copyright = document.createElement("span");
    copyright.className = "swa-global-footer__copyright";
    copyright.textContent = "© Skunkworks Academy " + new Date().getFullYear();
    copyrightItem.appendChild(copyright);
    legal.appendChild(copyrightItem);

    footer.appendChild(legal);
    mountFooter(footer);
  }

  ready(function () {
    createFooter();
    window.addEventListener("skunkworksacademy:account-change", createFooter);
  });
})();
