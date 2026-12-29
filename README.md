# dsh-sidebar-keeper

_(formerly dsh-panel-organizer; renamed to avoid colliding with the existing Asterlyra/dsh-panel-organizer plugin)_

Organize the DeepSeek Harness (DSH) left sidebar: keep the entries you use on the left, reorder them (including the Panels entry), and fold the rest into expandable, ordered category folders — without disabling, hiding or removing any plugin.

把 DeepSeek Harness 左侧栏的全局面板入口整理成分类文件夹：常用入口保留在侧栏并可调整顺序，其余收进「功能面板」入口，按分类展示、可搜索、可展开收起。不会停用、隐藏或卸载任何插件。

![功能面板](screenshots/panel.png)

![管理分类](screenshots/manage.png)

## Features

- **Keep in sidebar** — choose which global-panel entries stay in the left sidebar. By default the sidebar shows 插件 (Plugins), 插件市场 (Plugin Market), 功能面板 (Panels) and 重启应用 (Restart App); everything else is collected into the 功能面板 page.
- **Reorder** — move kept entries up/down in the sidebar (including the position of the 功能面板 entry itself), reorder categories, and reorder entries inside each category. 功能面板 is always kept and cannot be removed.
- **Category folders** — default categories: 学习与智能 (Learning & Insights), 自动化与任务 (Automation & Tasks), 创作与工具 (Create & Tools). Unassigned entries go to 其他 (Other), which stays last.
- **Search & expand/collapse** — filter entries by name; expand or collapse one group or all groups at once.
- **Manage categories** — create a category, click a name to rename it, delete a category (its entries move to 其他), add/remove members, and use ↑ ↓ to adjust ordering. Adding an entry to 保留在侧边栏 shows it in the sidebar immediately.
- **Reliable saving** — every change re-reads the latest saved configuration from `localStorage`, merges the change, then persists and refreshes the sidebar. Rapid consecutive clicks no longer overwrite each other (fixed in 1.3.1).
- **Stays in sync** — entries come from the `sidebar.panellist` slot, so plugins installed later appear automatically. Clicking an entry opens it through DSH's `layout.selectPanel(id)`.

## Install

Requirement: DSH **>= 0.4.0-rc.2 < 0.5.0** (verified on 0.4.0-rc.2 and 0.3.0-rc.5, Windows desktop, Chinese UI). The plugin is client-only; there is no build step and no install-time script.

- **GitHub Release (prebuilt tarball)**: download [`dsh-sidebar-keeper-1.3.5.tgz`](https://github.com/noa-l7/dsh-sidebar-keeper/releases/download/v1.3.5/dsh-sidebar-keeper-1.3.5.tgz), then open DSH → **Plugins → Add plugin** and choose the file (or paste the URL). On DSH 0.3.x use the `v1.3.4` release instead.
- **GitHub repository**: DSH → **Plugins → Add plugin** → paste `https://github.com/noa-l7/dsh-sidebar-keeper`.
- **Local folder**: **Add plugin** → choose the folder containing `package.json`.

After installing, the sidebar gets a **功能面板** entry. If the sidebar was already open before installing/updating, reload the window (or relaunch the desktop app) once so the new client module is loaded.

> Note: this package is named `dsh-sidebar-keeper`. It is unrelated to the npm package `dsh-sidebar-folders` (a different, right-sidebar file browser plugin), so the two do not conflict.

## Usage

1. Click **功能面板** in the left sidebar to see your panels grouped into folders. Search at the top; **全部展开 / 全部收起** toggles all folders.
2. Click **管理分类** to open category management:
   - **保留在侧边栏** — add functions, remove them with × (they move to 其他 and can still be opened from the page), reorder with ↑ ↓. 功能面板 itself is fixed.
   - Per-category: **+ 添加功能**, member ×, member ↑ ↓, category ↑ ↓ (other categories), rename by clicking the name, delete.
3. The sidebar order of kept entries (including 功能面板) is set by the ↑ ↓ buttons on the **保留在侧边栏** card; the sidebar shows them in that order.

## Configuration and data

The plugin has no configuration fields and no secrets. It only uses the browser's `localStorage`:

- `dsh.sidebar-folders.config.v1` — category structure, which entries are kept in the sidebar, ordering, and saved assignments.
- `dsh.sidebar-folders.expanded.v1` — which category folders are expanded.

(The `dsh.sidebar-folders.*` key names are kept from before the package rename so earlier configurations keep loading after upgrading.)

No network requests are made, and the host-side entry (`index.js`) is an empty `apply()`. The client registers only through DSH slots (`sidebar.panellist`, `main`) and opens panels through `layout.selectPanel`.

## How it works and reversibility

- Registers the 功能面板 sidebar entry via the official `sidebar.panellist` slot and its page via the `main` slot.
- Original sidebar rows are hidden by a small `<style>` element injected while the panel icon is mounted (marked `data-dsh-sidebar-keeper="hide"`). No plugin is unregistered or disabled; disabling or uninstalling this plugin immediately restores the original sidebar.
- Ordering uses CSS `order`; rows are identified by matching `button[aria-label]` text against the current UI labels. The plugin depends on the current sidebar DOM structure (`nav` rows containing `[data-slot="sidebar.panellist"]`). If DSH changes this structure, or if the UI language is not Chinese (built-in labels no longer match), hiding/ordering rules won't match and the sidebar falls back to showing all original entries — no functionality is lost.

## Disable / uninstall

DSH → **Plugins** → **侧栏管家** (Sidebar Keeper) → switch off or uninstall.

## Compatibility and limitations

- Verified on DSH 0.4.0-rc.2 and 0.3.0-rc.5 (Windows desktop, Chinese UI). The plugin declares `engines.dsh` so DSH refuses to load it with an `incompatible-version` notice after a major runtime change; a new release with an updated range (as in 1.3.5 for 0.4.0-rc.2) is then needed. Other UI languages and newer DSH versions are untested; DOM-dependent selectors may need updates.
- Because it works by adjusting the sidebar DOM of other panels (via CSS), an official DSH API change can degrade it to the default sidebar (see above) rather than break panels.
- After upgrading the plugin files, reload the page / relaunch the desktop app to pick up the new client bundle (Electron does not hot-reload client modules).

## Changelog

- **1.3.5** — updated `engines.dsh` to `^0.4.0-rc.2` so the plugin loads on DSH 0.4.0-rc.2 (it was skipped with `incompatible-version` because it still declared `^0.3.0-rc.5`); verified on 0.4.0-rc.2 with the same sidebar DOM. Behaviour unchanged.
- **1.3.4** — keep the saved position of the virtual Panels entry when loading configurations written under earlier package names (`dsh-sidebar-folders`, `dsh-panel-organizer`).
- **1.3.3** — renamed the package, client module id, DOM markers and events from `dsh-panel-organizer` to `dsh-sidebar-keeper` to avoid colliding with the existing `Asterlyra/dsh-panel-organizer` plugin; behaviour unchanged; `localStorage` keys unchanged.
- **1.3.2** — first public release (as `dsh-panel-organizer`, renamed in 1.3.3): MIT license, README, screenshots; package, client module id, DOM markers and events renamed from `dsh-sidebar-folders` to `dsh-panel-organizer`. `localStorage` keys keep the old `dsh.sidebar-folders.*` prefix so existing configurations carry over.
- **1.3.1** — fix rapid consecutive operations (adding several kept entries, creating/renaming/deleting categories, reordering) saving only the last change; writes now merge with the latest saved config first.
- **1.3.0** — kept-entries model ("保留在侧边栏"), reorderable kept entries including 功能面板, category and member ordering, search, expand/collapse, persistent state.

## License

[MIT](LICENSE)
