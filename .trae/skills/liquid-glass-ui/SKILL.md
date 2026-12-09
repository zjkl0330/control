---
name: "liquid-glass-ui"
description: "Customizable liquid-glass UI system: color tokens, blur/refraction effects, floating bottom bar, cards and switches. Invoke when the user asks to theme, beautify, reskin, or build a modern app interface."
---

# Liquid Glass UI

一套 token 驱动、可高度自定义的界面美化方案，复刻 KernelSU 的浮动底栏（`FloatingBottomBar.kt` + `liquid/Lens.kt`）并参考 SukiSU Nova 的外观体系（`AppearanceOverlay*`）。

适合：网页 / WebView / Capacitor 应用的美化、换肤、加一个悬浮玻璃底栏。

## 何时使用

- 用户要"美化 / 换肤 / 重做界面 / 加底栏 / 做液态玻璃"。
- 需要一套可调的主题变量（强调色、明暗、玻璃强度）。
- 需要浮动底栏 + 卡片 + 列表 + 开关的一致风格。

## 文件

| 文件 | 用途 |
|---|---|
| `assets/theme.css` | 设计 token + 组件样式（底栏 / 卡片 / 列表 / 开关） |
| `assets/glass-bar.js` | 透镜折射引擎 + tab 点击/拖动 |
| `assets/glass-bar.html` | 底栏 HTML 片段 |
| `assets/theme.example.json` | SukiSU Nova 风格的主题 token 示例 |
| `nova/tokens.json` | Nova 颜色 token schema（shared / light / dark）与默认值 |
| `nova/presets.json` | Nova 的三个颜色预设 |
| `nova/effects.json` | Nova 图像效果键、范围、默认值与 CSS 映射 |
| `nova/appearance.js` | 运行时模块：apply / setPreset / setEffect / setTheme |
| `reference/index.html` | 完整可运行示例（KernelSU 底栏复刻页） |

## 快速开始

1. 复制 `assets/theme.css`、`assets/glass-bar.js` 到项目。
2. `<html data-theme="dark">`（或 `light`），引入 CSS。
3. 按 `assets/glass-bar.html` 放入底栏结构，页面容器加 `class="lg-app"`。
4. 在 `</body>` 前引入 `glass-bar.js`（自动初始化 `[data-glass-bar]`）。
5. 用 CSS 变量改主题（见下）。

## 自定义

### 颜色 token

对应 SukiSU Nova 的 `accent / onAccent / textPrimary / textSecondary / textDisabled / surface / card / outline / error`，并支持 shared / light / dark。

| Nova token | CSS 变量 | 说明 |
|---|---|---|
| accent | `--lg-accent` | 主色 / 选中态 |
| onAccent | `--lg-on-accent` | 主色上的文字 |
| textPrimary | `--lg-text` | 主文字 |
| textSecondary | `--lg-text-secondary` | 次要文字 |
| textDisabled | `--lg-text-disabled` | 禁用文字 |
| surface | `--lg-bg` | 页面底色 |
| card | `--lg-card` | 卡片底色（可用半透明） |
| outline | `--lg-outline` | 描边 / 分割线 |
| error | `--lg-error` | 错误色 |

改主题只需覆盖变量：

```css
:root {
  --lg-accent: #ff7a45;
  --lg-bg: #0a0c10;
  --lg-card: rgba(255, 255, 255, .06);
}
```

明暗：`<html data-theme="light">` 会覆盖整套变量（见 `theme.css` 底部）。

### 玻璃与图像效果

对应 Nova 的 `ImageEffectsData`（saturation / contrast / brightness / sharpen）：

| 参数 | CSS 变量 | 默认 | 范围建议 |
|---|---|---|---|
| 模糊 | `--lg-blur` | `4px` | 0–20px |
| 饱和度 | `--lg-saturate` | `1.8` | 1–2 |
| 对比度 | `--lg-contrast` | `1.06` | .8–1.3 |
| 亮度 | `--lg-brightness` | `1.02` | .8–1.2 |
| 底栏底色透明度 | `--lg-bar-bg` | `rgba(28,27,31,.40)` | 0.2–0.6 |
| 选中块透明度 | `--lg-indicator-alpha` | `.10` | .06–.18 |

> 锐化（sharpen）CSS 没有原生对应，用 `contrast` + `saturate` 近似；不要声称是真实锐化。

### 底栏两种折射模式

在底栏元素上设置 `data-mode`：

- `data-mode="edge"`（默认，KernelSU 原版）：只在距边缘 `--lg-refraction-height` 的环带内折射，中间保持原样，靠底色 + 模糊统一观感。
- `data-mode="lens"`：整条底栏叠加平滑透镜曲率，中间也会弯，不会出现"中间不折射的矩形"。

相关变量：

```css
--lg-refraction-height: 24px;  /* 边缘折射带高度 */
--lg-refraction-amount: 24px;  /* 最大位移 */
```

### 背景图

```css
body { --lg-bg-image: url("./wallpaper.jpg"); }
.lg-wallpaper { background-image: var(--lg-bg-image); }
```

## 组件

- 底栏：`.lg-bar` + `.lg-indicator` + `.lg-tab`
- 容器：`.lg-app`
- 卡片：`.lg-card`
- 列表行：`.lg-row`
- 开关：`.lg-switch`（加 `.on`）
- 状态胶囊：`.lg-pill`

## 美化现有界面的流程

1. 盘点页面：背景、卡片、列表、导航、弹窗。
2. 先定 token（强调色 / 底色 / 卡片 / 描边），再动组件。
3. 把底部导航替换为 `.lg-bar`，保留原 tab 数量与文案。
4. 卡片统一 `--lg-radius`、半透明 `--lg-card`、`1px var(--lg-outline)`。
5. 用 `data-theme` 验证明暗两套。
6. 按下面的检查单过一遍。

## 检查单

- [ ] 文字对比度：正文 ≥ 4.5:1，次要文字 ≥ 3:1。
- [ ] tab 点击区 ≥ 44×44px。
- [ ] 底部 `env(safe-area-inset-bottom)` 已处理。
- [ ] `prefers-reduced-motion` 下关闭弹簧/动画。
- [ ] 非 Chromium：`backdrop-filter: url()` 不支持时自动降级为 `blur()`（JS 会加 `.no-lens`）。
- [ ] 背景图存在时，底栏 40% 底色 + 模糊仍能保证可读。

## 注意事项

- `backdrop-filter: url(#svg)` 只有 Chromium 系稳定支持；Safari/Firefox 必须保留 `no-lens` 降级。
- `edge` 模式的中间"不折射"是 KernelSU 的原始设计，不是 bug；觉得突兀就切 `lens`。
- 折射贴图由 Canvas 按元素尺寸 + DPR 生成，尺寸变化要重建（脚本已监听）。
- 页面 HTML 可能被浏览器/CDN 缓存，验证改动用带 `?v=` 的地址。

## 附属 Nova 模块

`nova/` 把 SukiSU Nova 的 `AppearanceOverlay` 体系整理成了可直接使用的 Web 模块，和主 skill 共用同一套 `--lg-*` 变量：

| 文件 | 内容 |
|---|---|
| `nova/tokens.json` | 颜色 token：accent / onAccent / textPrimary / textSecondary / textDisabled / surface / card / outline / error，支持 shared / light / dark |
| `nova/presets.json` | 三个预设：深色背景 / 浅色背景 / 次级文本 |
| `nova/effects.json` | sharpen / saturation / contrast / brightness 的范围、默认值与 CSS 映射 |
| `nova/appearance.js` | 运行时应用模块 |

```html
<script src="nova/appearance.js"></script>
<script>
  // 覆盖 token（只写要改的）
  LiquidGlassAppearance.apply({
    colors: { shared: { accent: "#FF7A45" }, light: { card: "rgba(255,255,255,.8)" } },
    effects: { saturation: 160, contrast: 108, brightness: 2 }
  });

  // 套用预设（只改颜色，保留当前 effects）
  LiquidGlassAppearance.setPreset(presets[0]);

  // 单项调参 / 切主题
  LiquidGlassAppearance.setEffect("saturation", 180);
  LiquidGlassAppearance.setTheme("dark");
</script>
```

注意：

- Nova 原生颜色是 `#AARRGGBB`，Web 模块统一用 CSS 颜色（`#RRGGBB` / `rgba()`），预设文件里已经转好。
- `sharpen` 在 CSS 里没有原生等价，模块只记录值（写到 `data-lg-sharpen`），不伪造锐化效果。
- 切 `data-theme` 后模块会自动重新应用当前主题的 token。
- 这些文件随 `control` 仓库一起版本化，可直接复制到其他项目。

## 参考

- KernelSU: `manager/.../ui/component/FloatingBottomBar.kt`、`liquid/Lens.kt`
- SukiSU Nova: `ui/component/appearance/*`、`ui/theme/AppearanceOverlayColors.kt`
