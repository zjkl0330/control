/* ============================================================
   Liquid Glass · Nova 外观模块（Web 版）
   把 SukiSU Nova 的 AppearanceOverlay 颜色 token / 预设 / 图像效果
   映射到 liquid-glass-ui 的 CSS 变量上。
   用法：
     LiquidGlassAppearance.apply({ colors: {shared,light,dark}, effects: {saturation,contrast,brightness} })
     LiquidGlassAppearance.setPreset(preset)
     LiquidGlassAppearance.setEffect("saturation", 180)
     LiquidGlassAppearance.setTheme("dark")
   ============================================================ */
(function (global) {
  "use strict";

  var TOKEN_VARS = {
    accent: "--lg-accent",
    onAccent: "--lg-on-accent",
    textPrimary: "--lg-text",
    textSecondary: "--lg-text-secondary",
    textDisabled: "--lg-text-disabled",
    surface: "--lg-bg",
    card: "--lg-card",
    outline: "--lg-outline",
    error: "--lg-error"
  };

  var pkg = { colors: { shared: {}, light: {}, dark: {} }, effects: {} };
  var root = document.documentElement;
  var observer = null;

  function activeTheme() {
    var t = root.getAttribute("data-theme");
    if (t === "light" || t === "dark") return t;
    return global.matchMedia && global.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  function applyColors() {
    var theme = activeTheme();
    // 先清掉模块写过的内联变量，避免上一个主题的覆盖泄漏到新主题
    Object.keys(TOKEN_VARS).forEach(function (token) {
      root.style.removeProperty(TOKEN_VARS[token]);
    });
    var colors = Object.assign({}, pkg.colors.shared, pkg.colors[theme]);
    Object.keys(colors).forEach(function (token) {
      var cssVar = TOKEN_VARS[token];
      if (cssVar) root.style.setProperty(cssVar, colors[token]);
    });
  }

  function applyEffects() {
    var e = pkg.effects || {};
    if (typeof e.saturation === "number") root.style.setProperty("--lg-saturate", String(e.saturation / 100));
    if (typeof e.contrast === "number") root.style.setProperty("--lg-contrast", String(e.contrast / 100));
    if (typeof e.brightness === "number") root.style.setProperty("--lg-brightness", String(1 + e.brightness / 100));
    if (typeof e.blur === "number") root.style.setProperty("--lg-blur", e.blur + "px");
    if (typeof e.sharpen === "number" && e.sharpen > 0) {
      // CSS 没有 unsharp mask；记录值但不伪造效果
      root.dataset.lgSharpen = String(e.sharpen);
    }
  }

  function watchTheme() {
    if (observer || !global.MutationObserver) return;
    observer = new MutationObserver(applyColors);
    observer.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  }

  function apply(next) {
    if (next && next.colors) {
      ["shared", "light", "dark"].forEach(function (mode) {
        pkg.colors[mode] = Object.assign({}, pkg.colors[mode], next.colors[mode] || {});
      });
    }
    if (next && next.effects) pkg.effects = Object.assign({}, pkg.effects, next.effects);
    applyColors();
    applyEffects();
    watchTheme();
    return pkg;
  }

  function setPreset(preset) {
    if (!preset || !preset.colors) return pkg;
    // 预设只覆盖颜色，保留当前 effects
    return apply({ colors: preset.colors });
  }

  function setEffect(key, value) {
    var effects = {};
    effects[key] = value;
    return apply({ effects: effects });
  }

  function setTheme(theme) {
    root.setAttribute("data-theme", theme === "light" ? "light" : "dark");
    applyColors();
  }

  global.LiquidGlassAppearance = {
    apply: apply,
    setPreset: setPreset,
    setEffect: setEffect,
    setTheme: setTheme,
    get current() { return pkg; }
  };
})(window);
