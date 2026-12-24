window.__ModuleLoader__.load({
  id: 'dsh-sidebar-keeper',
  factory: function (require) {
    var React = require('react');
    var h = React.createElement;
    var useState = React.useState;
    var useEffect = React.useEffect;

    var PANEL_ID = 'dsh-sidebar-keeper';
    // Storage keys keep the pre-rename prefix so configurations saved before
    // this public release continue to load after upgrading.
    var STORAGE_KEY = 'dsh.sidebar-folders.expanded.v1';
    var CONFIG_KEY = 'dsh.sidebar-folders.config.v1';
    var OTHER_ID = 'other';

    // "Keep in sidebar" is a built-in category: entries assigned to it stay
    // visible in the sidebar and are left out of the Feature panels page.
    // The original three fixed entries default to it, so a fresh install (or
    // an upgraded config from before this category existed) looks unchanged.
    var KEEP_GROUP_ID = 'keep';
    var KEEP_IDS = { plugins: true, 'dsh-market': true, 'dsh-restart-now': true };
    var KEEP_IDS_LIST = ['plugins', 'dsh-market', 'dsh-restart-now'];
    var KEEP_LABELS = ['插件', '插件市场', '重启应用'];
    var DEFAULT_KEEP_ORDER = ['plugins', 'dsh-market', PANEL_ID, 'dsh-restart-now'];

    function isZh() {
      try {
        var lang = (document.documentElement && document.documentElement.lang) || '';
        if (!lang) lang = (navigator && navigator.language) || '';
        return String(lang).toLowerCase().indexOf('zh') === 0;
      } catch (e) {
        return true;
      }
    }

    function text(zh) {
      if (zh) {
        return {
          nav: '功能面板',
          title: '功能面板',
          search: '搜索面板…',
          clear: '清除搜索',
          expandAll: '全部展开',
          collapseAll: '全部收起',
          noMatch: '没有找到匹配的面板。',
          empty: '还没有可显示的入口。',
          count: function (n) { return n + ' 个'; },
          fail: '暂时打不开这个面板，请稍后再试。',
          manage: '管理分类',
          manageTitle: '管理分类',
          close: '关闭',
          categories: '分类',
          addPanel: '添加功能',
          removeLabel: '移出分类',
          removeTitle: '移到「其他」',
          keepTitle: '保留在侧边栏',
          keepHint: '「保留在侧边栏」里的入口会直接显示在侧边栏，不放进功能面板；用 ↑ ↓ 调整它们与「功能面板」入口的顺序。其余入口收进功能面板，分类和分类内的顺序也可以调整。',
          keepEmpty: '还没有保留在侧边栏的入口，点击「添加功能」选择。',
          keepRemoveTitle: '移出后放进功能面板的「其他」',
          moveUp: '上移',
          moveDown: '下移',
          moveCatUp: '上移分类',
          moveCatDown: '下移分类',
          editLabel: '改名',
          toggleCategory: '展开/收起',
          noItems: '还没有功能，点击「添加功能」选择。',
          otherHint: '未归类的功能会自动出现在这里。',
          allAdded: '所有功能都已加入此分类。',
          newCategory: '新分类名称',
          addCategory: '添加分类',
          renameLabel: '分类名称',
          deleteLabel: '删除分类',
          deleteTitle: '删除后，其中的面板会移到「其他」',
          duplicate: '已有同名分类，请换一个名称。',
          reset: '恢复默认分类',
          done: '完成'
        };
      }
      return {
        nav: 'Panels',
        title: 'Feature panels',
        search: 'Search panels…',
        clear: 'Clear search',
        expandAll: 'Expand all',
        collapseAll: 'Collapse all',
        noMatch: 'No panels match your search.',
        empty: 'No entries to show yet.',
        count: function (n) { return n + (n === 1 ? ' item' : ' items'); },
        fail: 'This panel could not be opened right now. Please try again.',
        manage: 'Manage categories',
        manageTitle: 'Manage categories',
        close: 'Close',
        categories: 'Categories',
        addPanel: 'Add panels',
        removeLabel: 'Remove from category',
        removeTitle: 'Move to "Other"',
        keepTitle: 'Keep in sidebar',
        keepHint: 'Entries in "Keep in sidebar" stay visible in the sidebar and are left out of Feature panels. Use the arrows to set their order, including where the Feature panels entry sits. Everything else is tucked into Feature panels, where category order and entry order can also be changed.',
        keepEmpty: 'Nothing is kept in the sidebar yet. Click "Add panels" to pick some.',
        keepRemoveTitle: 'Remove and move to "Other" in Feature panels',
        moveUp: 'Move up',
        moveDown: 'Move down',
        moveCatUp: 'Move category up',
        moveCatDown: 'Move category down',
        editLabel: 'Rename',
        toggleCategory: 'Expand or collapse',
        noItems: 'No panels yet. Click "Add panels" to pick some.',
        otherHint: 'Uncategorized panels show up here automatically.',
        allAdded: 'All panels are already in this category.',
        newCategory: 'New category name',
        addCategory: 'Add category',
        renameLabel: 'Category name',
        deleteLabel: 'Delete category',
        deleteTitle: 'Deleted panels move to "Other"',
        duplicate: 'A category with that name already exists.',
        reset: 'Restore defaults',
        done: 'Done'
      };
    }

    var DEFAULT_GROUPS = [
      {
        id: 'learning',
        zh: '学习与智能',
        en: 'Learning & insights',
        ids: ['dsh-learning-coach', 'agents', 'mnemon', 'skill-explorer', 'dsh-free-search', 'dsh-context']
      },
      {
        id: 'automation',
        zh: '自动化与任务',
        en: 'Automation & tasks',
        ids: ['schedules', 'task-board', 'dsh-notify-me-pending', 'forge-review']
      },
      {
        id: 'creation',
        zh: '创作与工具',
        en: 'Create & tools',
        ids: ['image-gen', 'dsh-ppt.workbench', 'windows-mcp-control']
      }
    ];

    function defaultConfig(zh) {
      var categories = [];
      var assign = {};
      for (var i = 0; i < DEFAULT_GROUPS.length; i += 1) {
        var def = DEFAULT_GROUPS[i];
        categories.push({ id: def.id, name: zh ? def.zh : def.en });
        for (var j = 0; j < def.ids.length; j += 1) assign[def.ids[j]] = def.id;
      }
      for (var k = 0; k < KEEP_IDS_LIST.length; k += 1) {
        assign[KEEP_IDS_LIST[k]] = KEEP_GROUP_ID;
      }
      categories.push({ id: OTHER_ID, name: zh ? '其他' : 'Other' });
      return { categories: categories, assign: assign, order: { keep: DEFAULT_KEEP_ORDER.slice(), cats: {} } };
    }

    function cleanIdList(value) {
      var out = [];
      var seen = {};
      if (!Array.isArray(value)) return out;
      for (var i = 0; i < value.length; i += 1) {
        var id = value[i];
        if (typeof id !== 'string' || !id || seen[id]) continue;
        seen[id] = true;
        out.push(id);
      }
      return out;
    }

    // Earlier package names of this same plugin: keep the user's saved
    // position of the virtual Panels entry after the package rename.
    var LEGACY_PANEL_IDS = ['dsh-sidebar-folders', 'dsh-panel-organizer'];

    function cleanOrderList(value) {
      var cleaned = cleanIdList(value);
      var out = [];
      for (var i = 0; i < cleaned.length; i += 1) {
        var id = LEGACY_PANEL_IDS.indexOf(cleaned[i]) >= 0 ? PANEL_ID : cleaned[i];
        if (out.indexOf(id) < 0) out.push(id);
      }
      return out;
    }

    function cloneOrder(order) {
      var out = { keep: [], cats: {} };
      if (order && Array.isArray(order.keep)) out.keep = order.keep.slice();
      if (order && order.cats && typeof order.cats === 'object') {
        for (var key in order.cats) {
          if (Object.prototype.hasOwnProperty.call(order.cats, key) && Array.isArray(order.cats[key])) out.cats[key] = order.cats[key].slice();
        }
      }
      return out;
    }

    function orderBySaved(saved, ids) {
      var out = [];
      var seen = {};
      var have = {};
      for (var h = 0; h < ids.length; h += 1) have[ids[h]] = true;
      if (Array.isArray(saved)) {
        for (var i = 0; i < saved.length; i += 1) {
          var id = saved[i];
          if (have[id] && !seen[id]) { seen[id] = true; out.push(id); }
        }
      }
      for (var j = 0; j < ids.length; j += 1) {
        var x = ids[j];
        if (!seen[x]) { seen[x] = true; out.push(x); }
      }
      return out;
    }

    function sortItemsByOrder(items, saved) {
      if (!Array.isArray(items) || items.length < 2) return items;
      var ids = [];
      for (var i = 0; i < items.length; i += 1) ids.push(items[i].id);
      var ordered = orderBySaved(saved, ids);
      var byId = {};
      for (var j = 0; j < items.length; j += 1) byId[items[j].id] = items[j];
      var out = [];
      for (var k = 0; k < ordered.length; k += 1) out.push(byId[ordered[k]]);
      return out;
    }

    function saveConfig(config) {
      try { window.localStorage.setItem(CONFIG_KEY, JSON.stringify(config)); } catch (e) { /* ignore */ }
    }

    function loadConfig(zh) {
      try {
        var raw = window.localStorage.getItem(CONFIG_KEY);
        if (!raw) return defaultConfig(zh);
        var parsed = JSON.parse(raw);
        if (!parsed || !Array.isArray(parsed.categories)) return defaultConfig(zh);
        var categories = [];
        var seen = {};
        for (var i = 0; i < parsed.categories.length; i += 1) {
          var item = parsed.categories[i];
          if (!item || typeof item.id !== 'string' || typeof item.name !== 'string') continue;
          var name = item.name.trim().slice(0, 24);
          if (!item.id || !name || item.id === OTHER_ID || seen[item.id]) continue;
          seen[item.id] = true;
          categories.push({ id: item.id, name: name });
        }
        categories.push({ id: OTHER_ID, name: zh ? '其他' : 'Other' });
        var assign = {};
        if (parsed.assign && typeof parsed.assign === 'object') {
          for (var key in parsed.assign) {
            if (!Object.prototype.hasOwnProperty.call(parsed.assign, key)) continue;
            var target = parsed.assign[key];
            if (typeof target === 'string' && (target === OTHER_ID || target === KEEP_GROUP_ID || seen[target])) assign[key] = target;
          }
        }
        for (var m = 0; m < KEEP_IDS_LIST.length; m += 1) {
          var keepId = KEEP_IDS_LIST[m];
          if (!Object.prototype.hasOwnProperty.call(assign, keepId)) assign[keepId] = KEEP_GROUP_ID;
        }
        var order = { keep: [], cats: {} };
        if (parsed.order && typeof parsed.order === 'object') {
          order.keep = cleanOrderList(parsed.order.keep);
          if (parsed.order.cats && typeof parsed.order.cats === 'object') {
            for (var ck in parsed.order.cats) {
              if (Object.prototype.hasOwnProperty.call(parsed.order.cats, ck)) order.cats[ck] = cleanOrderList(parsed.order.cats[ck]);
            }
          }
        }
        if (!order.keep.length) order.keep = DEFAULT_KEEP_ORDER.slice();
        for (var p = 0; p < KEEP_IDS_LIST.length; p += 1) {
          var keepOrderId = KEEP_IDS_LIST[p];
          if (assign[keepOrderId] === KEEP_GROUP_ID && order.keep.indexOf(keepOrderId) < 0) order.keep.push(keepOrderId);
        }
        if (order.keep.indexOf(PANEL_ID) < 0) order.keep.push(PANEL_ID);
        return { categories: categories, assign: assign, order: order };
      } catch (e) {
        return defaultConfig(zh);
      }
    }

    function newCategoryId() {
      return 'custom-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    }

    function groupOf(config, panelId) {
      if (panelId === PANEL_ID) return KEEP_GROUP_ID;
      var target = config.assign[panelId];
      if (typeof target !== 'string') return OTHER_ID;
      if (target === KEEP_GROUP_ID) return KEEP_GROUP_ID;
      for (var i = 0; i < config.categories.length; i += 1) {
        if (config.categories[i].id === target) return target;
      }
      return OTHER_ID;
    }

    function cssAttr(value) {
      return '"' + String(value).replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
    }

    function keepSelectorFor(labels) {
      return labels.map(function (label) {
        return ':not(:has(button[aria-label=' + cssAttr(label) + ']))';
      }).join('');
    }

    function buildSidebarCss(sequence) {
      var keepLabels = [];
      for (var i = 0; i < sequence.length; i += 1) {
        if (sequence[i].id !== PANEL_ID) keepLabels.push(sequence[i].label);
      }
      var rules = [
        'nav:has([data-dsh-sf="own"]) > div:has([data-slot="sidebar.panellist"]):not(:has([data-dsh-sf="own"]))' + keepSelectorFor(keepLabels) + ' { display: none !important; }',
        'nav:has([data-dsh-sf="own"]) > span { display: none !important; }'
      ];
      for (var j = 0; j < sequence.length; j += 1) {
        var order = String((j + 1) * 10);
        if (sequence[j].id === PANEL_ID) {
          rules.push('nav:has([data-dsh-sf="own"]) > div:has([data-dsh-sf="own"]) { order: ' + order + ' !important; }');
        } else {
          rules.push('nav:has([data-dsh-sf="own"]) > div:has(button[aria-label=' + cssAttr(sequence[j].label) + ']) { order: ' + order + ' !important; }');
        }
      }
      return rules.join('\n');
    }

    function keepSequenceFor(slots, config) {
      var list = [];
      var seen = {};
      var fromSlots = {};
      function add(id, label) {
        if (!id || seen[id] || typeof label !== 'string') return;
        var clean = label.trim();
        if (!clean) return;
        seen[id] = true;
        list.push({ id: id, label: clean });
      }
      try {
        var entries = slots.entries('sidebar.panellist') || [];
        for (var i = 0; i < entries.length; i += 1) {
          var entry = entries[i] || {};
          var options = entry.options || {};
          var id = options.id;
          if (!id || id === PANEL_ID) continue;
          fromSlots[id] = true;
          if (groupOf(config, id) === KEEP_GROUP_ID) add(id, labelText({ label: options.label, id: id }));
        }
      } catch (e) {
        // fall through to the default labels
      }
      for (var k = 0; k < KEEP_IDS_LIST.length; k += 1) {
        var keepId = KEEP_IDS_LIST[k];
        if (!fromSlots[keepId] && config.assign[keepId] === KEEP_GROUP_ID) add(keepId, KEEP_LABELS[k]);
      }
      add(PANEL_ID, text(isZh()).nav);
      var ids = [];
      for (var m = 0; m < list.length; m += 1) ids.push(list[m].id);
      var ordered = orderBySaved(config.order && config.order.keep, ids);
      var byId = {};
      for (var n = 0; n < list.length; n += 1) byId[list[n].id] = list[n];
      var out = [];
      for (var q = 0; q < ordered.length; q += 1) out.push(byId[ordered[q]]);
      return out;
    }

    var PAGE_CSS = `
      .sfx-page { height: 100%; min-height: 0; overflow-y: auto; box-sizing: border-box; background: var(--dsw-alias-bg-base); color: var(--dsw-alias-label-primary); }
      .sfx-page, .sfx-page * { box-sizing: border-box; }
      .sfx-wrap { max-width: 820px; margin: 0 auto; padding: 36px 28px 56px; }
      .sfx-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 20px; }
      .sfx-headMain { display: flex; align-items: center; gap: 14px; min-width: 0; }
      .sfx-mark { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 40px; height: 40px; border-radius: 12px; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }
      .sfx-headText { min-width: 0; }
      .sfx-title { margin: 0; font-size: 22px; line-height: 1.3; font-weight: 600; letter-spacing: -0.01em; color: var(--dsw-alias-label-primary); }
      .sfx-manage { flex: none; display: inline-flex; align-items: center; gap: 7px; height: 34px; padding: 0 13px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 10px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12.5px; cursor: pointer; }
      .sfx-manage:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
      .sfx-toolbar { display: flex; align-items: center; gap: 10px; margin-bottom: 14px; }
      .sfx-search { position: relative; flex: 1 1 auto; display: flex; align-items: center; min-width: 0; height: 38px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 11px; background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-tertiary); }
      .sfx-search:focus-within { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary) 14%, transparent); }
      .sfx-search > svg { flex: none; margin-right: 8px; }
      .sfx-searchInput { flex: 1 1 auto; min-width: 0; height: 100%; padding: 0; border: 0; outline: none; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
      .sfx-searchInput::placeholder { color: var(--dsw-alias-label-tertiary); }
      .sfx-clear { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 22px; height: 22px; margin-left: 4px; border: 0; border-radius: 50%; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 16px; line-height: 1; cursor: pointer; }
      .sfx-clear:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
      .sfx-ghost { flex: none; height: 38px; padding: 0 14px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 11px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12.5px; cursor: pointer; white-space: nowrap; }
      .sfx-ghost:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
      .sfx-groups { display: flex; flex-direction: column; gap: 12px; }
      .sfx-group { border: 1px solid var(--dsw-alias-border-l3); border-radius: 16px; background: var(--dsw-alias-card-fill, var(--dsw-alias-bg-layer-2)); overflow: hidden; }
      .sfx-group-head { display: flex; align-items: center; gap: 10px; width: 100%; padding: 15px 18px; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
      .sfx-group-head:hover { background: var(--dsw-alias-interactive-bg-hover); }
      .sfx-group-headStatic, .sfx-group-headStatic:hover { cursor: default; background: transparent; }
      .sfx-chevron { flex: none; color: var(--dsw-alias-label-tertiary); transition: transform 140ms ease; }
      .sfx-group-head[aria-expanded="true"] .sfx-chevron { transform: rotate(90deg); }
      .sfx-group-title { flex: 1 1 auto; min-width: 0; font-size: 14.5px; font-weight: 600; color: var(--dsw-alias-label-primary); }
      .sfx-count { flex: none; font-size: 12px; color: var(--dsw-alias-label-tertiary); }
      .sfx-group-body { padding: 14px; border-top: 1px solid var(--dsw-alias-border-l2); }
      .sfx-group-body[hidden] { display: none; }
      .sfx-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 8px; }
      .sfx-entry { display: flex; align-items: center; gap: 11px; min-width: 0; padding: 10px 11px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13.5px; text-align: left; cursor: pointer; }
      .sfx-entry:hover { background: var(--dsw-alias-interactive-bg-hover); border-color: var(--dsw-alias-border-l3); }
      .sfx-entry:active { background: var(--dsw-alias-interactive-bg-active); }
      .sfx-entry-icon { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 34px; height: 34px; border-radius: 10px; color: var(--dsw-alias-label-secondary); background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent); }
      .sfx-entry:hover .sfx-entry-icon, .sfx-entry:focus-visible .sfx-entry-icon { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }
      .sfx-entry-label { flex: 1 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      .sfx-entry-arrow { flex: none; color: var(--dsw-alias-label-tertiary); opacity: 0; transform: translateX(-3px); transition: opacity 120ms ease, transform 120ms ease; }
      .sfx-entry:hover .sfx-entry-arrow, .sfx-entry:focus-visible .sfx-entry-arrow { opacity: 1; transform: none; }
      .sfx-error { margin-bottom: 14px; padding: 10px 12px; border-radius: 10px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); color: var(--dsw-alias-state-error-primary); font-size: 13px; line-height: 1.5; }
      .sfx-empty { padding: 30px 16px; border: 1px dashed var(--dsw-alias-border-l3); border-radius: 16px; color: var(--dsw-alias-label-secondary); font-size: 13px; text-align: center; }
      .sfx-modalBackdrop { position: fixed; inset: 0; z-index: 1200; display: flex; align-items: center; justify-content: center; padding: 24px; background: rgba(8, 12, 24, 0.52); }
      .sfx-modal { width: min(560px, 100%); max-height: min(760px, calc(100vh - 48px)); display: flex; flex-direction: column; border: 1px solid var(--dsw-alias-border-l3); border-radius: 18px; background: var(--dsw-alias-card-fill, var(--dsw-alias-bg-layer-2)); color: var(--dsw-alias-label-primary); box-shadow: 0 24px 64px rgba(0, 0, 0, 0.45); overflow: hidden; }
      .sfx-modalHead { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 20px 22px 14px; }
      .sfx-modalTitle { margin: 0; font-size: 17px; line-height: 1.4; font-weight: 600; color: var(--dsw-alias-label-primary); }
      .sfx-modalClose { display: inline-flex; align-items: center; justify-content: center; width: 30px; height: 30px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 20px; line-height: 1; cursor: pointer; }
      .sfx-modalClose:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
      .sfx-modalBody { flex: 1 1 auto; min-height: 0; overflow-y: auto; padding: 4px 22px 18px; display: flex; flex-direction: column; gap: 22px; }
      .sfx-modalError { padding: 8px 11px; border-radius: 9px; background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); color: var(--dsw-alias-state-error-primary); font-size: 12.5px; line-height: 1.5; }
      .sfx-sectionLabel { margin-bottom: 8px; font-size: 12px; font-weight: 600; letter-spacing: 0.04em; color: var(--dsw-alias-label-tertiary); }
      .sfx-catList { display: flex; flex-direction: column; gap: 6px; }
      .sfx-catRow { display: flex; align-items: center; gap: 8px; min-height: 38px; padding: 0 6px 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-1, transparent); }
      .sfx-catInput { flex: 1 1 auto; min-width: 0; height: 30px; padding: 0 4px; border: 0; border-radius: 6px; outline: none; background: transparent; color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
      .sfx-catInput:focus { background: var(--dsw-alias-bg-base); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 30%, transparent); }
      .sfx-catFixed { flex: 1 1 auto; min-width: 0; font-size: 13px; color: var(--dsw-alias-label-secondary); }
      .sfx-catCount { flex: none; font-size: 12px; color: var(--dsw-alias-label-tertiary); white-space: nowrap; }
      .sfx-catMove { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 26px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 1; cursor: pointer; }
      .sfx-catMove:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
      .sfx-catDelete { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; }
      .sfx-catDelete:hover { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); color: var(--dsw-alias-state-error-primary); }
      .sfx-catFold { flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 7px; height: 34px; padding: 0 2px; border: 0; background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer; }
      .sfx-catFold:hover .sfx-catName { color: var(--dsw-alias-state-business-primary); }
      .sfx-catChevron { flex: none; color: var(--dsw-alias-label-tertiary); transition: transform 140ms ease; }
      .sfx-catFold[aria-expanded="true"] .sfx-catChevron { transform: rotate(90deg); }
      .sfx-catName { flex: 1 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 14px; font-weight: 700; letter-spacing: 0.02em; color: var(--dsw-alias-label-primary); }
      .sfx-catEdit { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 28px; height: 28px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: pointer; }
      .sfx-catEdit:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
      .sfx-catEditRow { flex: 1 1 auto; min-width: 0; display: flex; align-items: center; gap: 8px; }
      .sfx-catInputRow { flex: 1 1 auto; min-width: 0; display: flex; align-items: center; height: 34px; padding: 0 8px; border-radius: 8px; background: var(--dsw-alias-bg-base); box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-state-business-primary) 30%, transparent); }
      .sfx-catInputRow .sfx-catInput { height: 30px; padding: 0 2px; }
      .sfx-catCards { display: flex; flex-direction: column; gap: 10px; }
      .sfx-catCard { border: 1px solid var(--dsw-alias-border-l2); border-radius: 12px; background: var(--dsw-alias-bg-layer-1, transparent); overflow: hidden; }
      .sfx-catCardHead { display: flex; align-items: center; gap: 8px; min-height: 40px; padding: 4px 8px 4px 12px; background: color-mix(in srgb, var(--dsw-alias-state-business-primary) 7%, transparent); }
      .sfx-catCardBody { display: flex; flex-direction: column; gap: 2px; padding: 4px 10px 8px; border-top: 1px solid var(--dsw-alias-border-l3); }
      .sfx-memberRow { display: flex; align-items: center; gap: 9px; min-height: 36px; padding: 0 4px; }
      .sfx-memberRow + .sfx-memberRow { border-top: 1px solid var(--dsw-alias-border-l2); }
      .sfx-memberRemove { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 17px; line-height: 1; cursor: pointer; }
      .sfx-memberMove { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 24px; height: 26px; border: 0; border-radius: 8px; background: transparent; color: var(--dsw-alias-label-tertiary); font-size: 13px; line-height: 1; cursor: pointer; }
      .sfx-memberMove:hover { background: var(--dsw-alias-interactive-bg-hover); color: var(--dsw-alias-label-primary); }
      .sfx-memberMove:disabled, .sfx-catMove:disabled { opacity: 0.35; background: transparent; color: var(--dsw-alias-label-tertiary); cursor: default; }
      .sfx-memberRemove:hover { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); color: var(--dsw-alias-state-error-primary); }
      .sfx-catEmpty { padding: 6px 4px 2px; font-size: 12.5px; color: var(--dsw-alias-label-tertiary); }
      .sfx-catFoot { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-top: 6px; }
      .sfx-addToggle { display: inline-flex; align-items: center; gap: 5px; height: 30px; padding: 0 12px; border: 1px dashed var(--dsw-alias-border-l3); border-radius: 8px; background: transparent; color: var(--dsw-alias-label-secondary); font: inherit; font-size: 12.5px; cursor: pointer; }
      .sfx-addToggle:hover { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-label-tertiary); background: var(--dsw-alias-interactive-bg-hover); }
      .sfx-catHint { font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-tertiary); }
      .sfx-picker { display: flex; flex-wrap: wrap; gap: 6px; padding: 8px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 10px; background: var(--dsw-alias-bg-layer-2, transparent); }
      .sfx-pickItem { display: inline-flex; align-items: center; gap: 6px; max-width: 100%; height: 30px; padding: 0 10px; border: 1px solid var(--dsw-alias-border-l2); border-radius: 8px; background: var(--dsw-alias-card-fill, transparent); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12.5px; cursor: pointer; }
      .sfx-pickItem:hover { border-color: var(--dsw-alias-state-business-primary); color: var(--dsw-alias-state-business-primary); }
      .sfx-pickItem span { overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
      .sfx-newRow { display: flex; align-items: center; gap: 8px; margin-top: 8px; }
      .sfx-textInput { flex: 1 1 auto; min-width: 0; height: 36px; padding: 0 12px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 10px; outline: none; background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary); font: inherit; font-size: 13px; }
      .sfx-textInput::placeholder { color: var(--dsw-alias-label-tertiary); }
      .sfx-textInput:focus { border-color: var(--dsw-alias-state-business-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-business-primary) 14%, transparent); }
      .sfx-primary { flex: none; height: 36px; padding: 0 16px; border: 0; border-radius: 10px; background: var(--dsw-alias-brand-primary); color: #fff; font: inherit; font-size: 13px; font-weight: 500; cursor: pointer; white-space: nowrap; }
      .sfx-primary:hover { filter: brightness(1.08); }
      .sfx-primary:disabled { opacity: 0.45; cursor: default; filter: none; }
      .sfx-hint { margin: -2px 0 8px; font-size: 12px; line-height: 1.5; color: var(--dsw-alias-label-tertiary); }
      .sfx-assignList { display: flex; flex-direction: column; }
      .sfx-assignRow { display: flex; align-items: center; gap: 10px; padding: 6px 2px; }
      .sfx-assignRow + .sfx-assignRow { border-top: 1px solid var(--dsw-alias-border-l2); }
      .sfx-assignIcon { flex: none; display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; border-radius: 8px; color: var(--dsw-alias-label-secondary); background: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent); }
      .sfx-assignName { flex: 1 1 auto; min-width: 0; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-size: 13px; color: var(--dsw-alias-label-secondary); }
      .sfx-memberRow:hover .sfx-assignName { color: var(--dsw-alias-label-primary); }
      .sfx-select { flex: none; width: 152px; height: 32px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l3); border-radius: 8px; outline: none; background: var(--dsw-alias-bg-layer-1, transparent); color: var(--dsw-alias-label-primary); font: inherit; font-size: 12.5px; cursor: pointer; }
      .sfx-select option { background: var(--dsw-alias-card-fill, var(--dsw-alias-bg-layer-2, #1c1c1e)); color: var(--dsw-alias-label-primary); }
      .sfx-select:focus { border-color: var(--dsw-alias-state-business-primary); }
      .sfx-modalFoot { flex: none; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 14px 22px 18px; border-top: 1px solid var(--dsw-alias-border-l2); }
      .sfx-reset { padding: 6px 2px; border: 0; background: transparent; color: var(--dsw-alias-label-tertiary); font: inherit; font-size: 12.5px; cursor: pointer; }
      .sfx-reset:hover { color: var(--dsw-alias-label-primary); text-decoration: underline; }
      .sfx-group-head:focus-visible, .sfx-entry:focus-visible, .sfx-ghost:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: -2px; }
      .sfx-manage:focus-visible, .sfx-modalClose:focus-visible, .sfx-catDelete:focus-visible, .sfx-catFold:focus-visible, .sfx-catEdit:focus-visible, .sfx-catMove:focus-visible, .sfx-memberRemove:focus-visible, .sfx-memberMove:focus-visible, .sfx-addToggle:focus-visible, .sfx-pickItem:focus-visible, .sfx-primary:focus-visible, .sfx-reset:focus-visible, .sfx-select:focus-visible { outline: var(--dsw-focus-ring-width, 2px) solid var(--dsw-focus-ring-color, var(--dsw-alias-state-business-primary)); outline-offset: 1px; }
      .sfx-clear:focus-visible, .sfx-searchInput:focus-visible { outline: none; }
      .sfx-search:focus-within { outline: none; }
      @media (max-width: 560px) {
        .sfx-wrap { padding: 22px 14px 40px; }
        .sfx-head { align-items: flex-start; }
        .sfx-toolbar { flex-wrap: wrap; }
        .sfx-search { flex-basis: 100%; }
        .sfx-grid { grid-template-columns: 1fr; }
        .sfx-modalBackdrop { padding: 12px; }
        .sfx-modalHead { padding: 16px 16px 10px; }
        .sfx-modalBody { padding: 4px 16px 14px; }
        .sfx-modalFoot { padding: 12px 16px 14px; }
        .sfx-select { width: 128px; }
      }
    `;

    function strokeIcon(size, children) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 24 24',
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth: 1.7,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true'
      }, children);
    }

    function gridIconChildren() {
      return [
        h('rect', { key: 'a', x: 4, y: 4, width: 6.3, height: 6.3, rx: 1.6 }),
        h('rect', { key: 'b', x: 13.7, y: 4, width: 6.3, height: 6.3, rx: 1.6 }),
        h('rect', { key: 'c', x: 4, y: 13.7, width: 6.3, height: 6.3, rx: 1.6 }),
        h('rect', { key: 'd', x: 13.7, y: 13.7, width: 6.3, height: 6.3, rx: 1.6 })
      ];
    }

    function entryIconChildren(id) {
      switch (id) {
        case 'dsh-learning-coach':
          return [
            h('path', { key: 'a', d: 'M12 6.4C10.5 5.2 8.4 4.6 5.5 4.8V17c2.9-.2 5 .4 6.5 1.7 1.5-1.3 3.6-1.9 6.5-1.7V4.8C15.6 4.6 13.5 5.2 12 6.4z' }),
            h('path', { key: 'b', d: 'M12 6.4v12.3' })
          ];
        case 'agents':
          return [
            h('rect', { key: 'a', x: 4, y: 8, width: 16, height: 11, rx: 3 }),
            h('path', { key: 'b', d: 'M12 8V5.2' }),
            h('circle', { key: 'c', cx: 12, cy: 3.6, r: 1.2 }),
            h('path', { key: 'd', d: 'M9 13h.01' }),
            h('path', { key: 'e', d: 'M15 13h.01' }),
            h('path', { key: 'f', d: 'M9.5 16h5' })
          ];
        case 'mnemon':
          return [
            h('ellipse', { key: 'a', cx: 12, cy: 5.6, rx: 7, ry: 2.5 }),
            h('path', { key: 'b', d: 'M5 5.6v5.8c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5V5.6' }),
            h('path', { key: 'c', d: 'M5 11.4v5.9c0 1.4 3.1 2.5 7 2.5s7-1.1 7-2.5v-5.9' })
          ];
        case 'skill-explorer':
          return [
            h('path', { key: 'a', d: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.2 1 5.9-5.2-2.8-5.2 2.8 1-5.9L3.5 9.7l5.9-.9z' })
          ];
        case 'dsh-free-search':
          return [
            h('circle', { key: 'a', cx: 10.8, cy: 10.8, r: 6.4 }),
            h('path', { key: 'b', d: 'M15.6 15.6L21 21' })
          ];
        case 'dsh-context':
          return [
            h('path', { key: 'a', d: 'M4 19.5h16' }),
            h('path', { key: 'b', d: 'M7.5 19.5V12' }),
            h('path', { key: 'c', d: 'M12 19.5V6.5' }),
            h('path', { key: 'd', d: 'M16.5 19.5v-9.2' })
          ];
        case 'schedules':
          return [
            h('rect', { key: 'a', x: 3.5, y: 5, width: 17, height: 15, rx: 3 }),
            h('path', { key: 'b', d: 'M8 3.2v3' }),
            h('path', { key: 'c', d: 'M16 3.2v3' }),
            h('path', { key: 'd', d: 'M3.5 9.8h17' }),
            h('path', { key: 'e', d: 'M8.2 14h.01' }),
            h('path', { key: 'f', d: 'M12 14h.01' }),
            h('path', { key: 'g', d: 'M15.8 14h.01' })
          ];
        case 'task-board':
          return [
            h('rect', { key: 'a', x: 3.5, y: 4, width: 17, height: 16, rx: 3 }),
            h('path', { key: 'b', d: 'M9.3 4v16' }),
            h('path', { key: 'c', d: 'M15 8.5h2.2' }),
            h('path', { key: 'd', d: 'M15 12h2.2' }),
            h('path', { key: 'e', d: 'M5.6 8.5h1' }),
            h('path', { key: 'f', d: 'M5.6 12h1' })
          ];
        case 'dsh-notify-me-pending':
          return [
            h('path', { key: 'a', d: 'M4 13.2l2.4-7.7h11.2L20 13.2v5.8H4z' }),
            h('path', { key: 'b', d: 'M4 13.2h4.4l1.5 2.4h4.2l1.5-2.4H20' })
          ];
        case 'forge-review':
          return [
            h('rect', { key: 'a', x: 3.5, y: 4, width: 17, height: 16, rx: 3 }),
            h('path', { key: 'b', d: 'M8 12.1l2.8 2.8 5.2-5.6' })
          ];
        case 'image-gen':
          return [
            h('rect', { key: 'a', x: 3.5, y: 4.5, width: 17, height: 15, rx: 3 }),
            h('circle', { key: 'b', cx: 8.6, cy: 9.6, r: 1.5 }),
            h('path', { key: 'c', d: 'M4.5 17l4.7-4.2 3.4 3 2.9-2.4L20 17' })
          ];
        case 'dsh-ppt.workbench':
          return [
            h('rect', { key: 'a', x: 3.5, y: 4, width: 17, height: 11.5, rx: 2.2 }),
            h('path', { key: 'b', d: 'M12 15.5V20' }),
            h('path', { key: 'c', d: 'M8.2 20h7.6' }),
            h('path', { key: 'd', d: 'M8.3 11.2V9.3' }),
            h('path', { key: 'e', d: 'M12 11.2V7.6' }),
            h('path', { key: 'f', d: 'M15.7 11.2V10' })
          ];
        case 'windows-mcp-control':
          return [
            h('rect', { key: 'a', x: 3.5, y: 4.5, width: 17, height: 11.5, rx: 2.5 }),
            h('path', { key: 'b', d: 'M12 16v4' }),
            h('path', { key: 'c', d: 'M8.5 20h7' })
          ];
        default:
          return gridIconChildren();
      }
    }

    function labelText(item) {
      var value = item.label;
      if (typeof value === 'function') {
        try { value = value(); } catch (e) { value = ''; }
      }
      if (typeof value === 'string' && value.trim()) return value.trim();
      return item.id;
    }

    function readEntries(slots) {
      var out = [];
      var seen = {};
      try {
        var list = slots.entries('sidebar.panellist') || [];
        for (var i = 0; i < list.length; i += 1) {
          var entry = list[i] || {};
          var options = entry.options || {};
          var id = options.id;
          if (!id || id === PANEL_ID || seen[id]) continue;
          var label = labelText({ label: options.label, id: id });
          seen[id] = true;
          out.push({
            id: id,
            order: typeof options.order === 'number' ? options.order : 0,
            label: options.label
          });
        }
      } catch (e) {
        // keep whatever was collected
      }
      out.sort(function (a, b) { return a.order - b.order; });
      return out;
    }

    function groupEntries(entries, config, query) {
      var q = (query || '').trim().toLowerCase();
      var matched = entries.filter(function (item) {
        if (groupOf(config, item.id) === KEEP_GROUP_ID) return false;
        if (!q) return true;
        return labelText(item).toLowerCase().indexOf(q) >= 0;
      });
      var buckets = [];
      var byId = {};
      for (var g = 0; g < config.categories.length; g += 1) {
        var bucket = { id: config.categories[g].id, title: config.categories[g].name, items: [] };
        buckets.push(bucket);
        byId[bucket.id] = bucket;
      }
      for (var i = 0; i < matched.length; i += 1) {
        var item = matched[i];
        var target = byId[groupOf(config, item.id)] || byId[OTHER_ID];
        if (target) target.items.push(item);
      }
      var catOrder = (config.order && config.order.cats) || {};
      for (var s = 0; s < buckets.length; s += 1) {
        if (buckets[s].items.length > 1) buckets[s].items = sortItemsByOrder(buckets[s].items, catOrder[buckets[s].id]);
      }
      var groups = [];
      for (var b = 0; b < buckets.length; b += 1) {
        if (buckets[b].items.length) groups.push(buckets[b]);
      }
      return groups;
    }

    function loadExpanded() {
      try {
        var raw = window.localStorage.getItem(STORAGE_KEY);
        var parsed = raw ? JSON.parse(raw) : null;
        var out = {};
        if (parsed && typeof parsed === 'object') {
          for (var key in parsed) {
            if (Object.prototype.hasOwnProperty.call(parsed, key) && parsed[key] === true) out[key] = true;
          }
        }
        return out;
      } catch (e) {
        return {};
      }
    }

    function saveExpanded(value) {
      try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(value || {})); } catch (e) { /* ignore */ }
    }

    function useEntries(slots) {
      var state = useState(function () { return readEntries(slots); });
      var entries = state[0];
      var setEntries = state[1];
      useEffect(function () {
        var alive = true;
        function refresh() {
          if (alive) setEntries(readEntries(slots));
        }
        refresh();
        var off = null;
        try { off = slots.subscribe('sidebar.panellist', refresh); } catch (e) { /* ignore */ }
        return function () {
          alive = false;
          if (typeof off === 'function') {
            try { off(); } catch (e) { /* ignore */ }
          }
        };
      }, [slots]);
      return entries;
    }

    function CategoryNameInput(props) {
      var state = useState(props.name);
      var value = state[0];
      var setValue = state[1];

      function commit() {
        var next = value.trim();
        if (!next || next === props.name) {
          props.onCancel();
          return;
        }
        if (props.onRename(next)) props.onDone();
        else setValue(props.name);
      }

      return h('input', {
        type: 'text',
        className: 'sfx-catInput',
        value: value,
        maxLength: 24,
        'aria-label': props.label,
        spellCheck: false,
        autoFocus: true,
        onChange: function (e) { setValue(e.target.value); },
        onBlur: commit,
        onKeyDown: function (e) {
          if (e.key === 'Enter') {
            e.preventDefault();
            e.target.blur();
          }
          if (e.key === 'Escape') {
            e.stopPropagation();
            props.onCancel();
          }
        }
      });
    }

    function apply(ctx) {
      var slots = ctx.slots;
      var layoutRef = { current: null };
      try {
        ctx.inject(['layout'], function (scope) {
          layoutRef.current = (scope && scope.layout) || null;
        });
      } catch (e) {
        // layout unavailable: the page still lists entries
      }

      function FolderIcon(owner) {
        var size = owner && typeof owner.size === 'number' ? owner.size : 16;

        useEffect(function () {
          var style = document.createElement('style');
          style.setAttribute('data-dsh-sidebar-keeper', 'hide');
          var observedNav = null;
          var observer = null;
          var cachedConfig = loadConfig(isZh());

          function findNav() {
            var own = document.querySelector('nav [data-dsh-sf="own"]');
            return own ? own.closest('nav') : null;
          }

          function rowsReady(nav) {
            if (!nav || !nav.querySelector('[data-dsh-sf="own"]')) return false;
            var rows = nav.children;
            for (var j = 0; j < rows.length; j += 1) {
              var row = rows[j];
              if (!row || row.tagName !== 'DIV') continue;
              if (row.querySelector('[data-dsh-sf="own"]')) continue;
              if (row.querySelector('button[aria-label]')) return true;
            }
            return false;
          }

          function sync() {
            var nav = findNav();
            if (nav !== observedNav) {
              if (observer) observer.disconnect();
              observer = null;
              observedNav = nav;
              if (nav && typeof MutationObserver === 'function') {
                observer = new MutationObserver(sync);
                observer.observe(nav, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] });
              }
            }
            if (rowsReady(nav)) {
              style.textContent = buildSidebarCss(keepSequenceFor(slots, cachedConfig));
              if (!style.parentNode) document.head.appendChild(style);
            } else if (style.parentNode) {
              style.remove();
            }
          }

          function onConfigChange() {
            cachedConfig = loadConfig(isZh());
            sync();
          }

          window.addEventListener('dsh-sidebar-keeper-config', onConfigChange);
          sync();
          return function () {
            window.removeEventListener('dsh-sidebar-keeper-config', onConfigChange);
            if (observer) observer.disconnect();
            try { if (style.parentNode) style.remove(); } catch (e) { /* ignore */ }
          };
        }, []);

        return h('span', {
          'data-dsh-sf': 'own',
          'aria-hidden': 'true',
          style: { display: 'inline-flex', alignItems: 'center', justifyContent: 'center', lineHeight: 0 }
        }, strokeIcon(size, gridIconChildren()));
      }

      function FoldersPanel() {
        var zh = isZh();
        var entries = useEntries(slots);
        var t = text(zh);

        var expandedState = useState(loadExpanded);
        var expanded = expandedState[0];
        var setExpanded = expandedState[1];
        var errorState = useState('');
        var error = errorState[0];
        var setError = errorState[1];
        var queryState = useState('');
        var query = queryState[0];
        var setQuery = queryState[1];
        var configState = useState(function () { return loadConfig(zh); });
        var config = configState[0];
        var setConfig = configState[1];
        var manageState = useState(false);
        var manageOpen = manageState[0];
        var setManageOpen = manageState[1];
        var newNameState = useState('');
        var newName = newNameState[0];
        var setNewName = newNameState[1];
        var manageErrorState = useState('');
        var manageError = manageErrorState[0];
        var setManageError = manageErrorState[1];
        var pickState = useState(null);
        var pickFor = pickState[0];
        var setPickFor = pickState[1];
        var openCatsState = useState({});
        var openCats = openCatsState[0];
        var setOpenCats = openCatsState[1];
        var editingIdState = useState(null);
        var editingId = editingIdState[0];
        var setEditingId = editingIdState[1];

        useEffect(function () {
          if (!manageOpen) return undefined;
          function onKey(e) {
            if (e.key === 'Escape') {
              setManageOpen(false);
              setManageError('');
              setNewName('');
              setPickFor(null);
              setEditingId(null);
            }
          }
          window.addEventListener('keydown', onKey);
          return function () { window.removeEventListener('keydown', onKey); };
        }, [manageOpen]);

        var searching = query.trim().length > 0;
        var groups = groupEntries(entries, config, query);

        var allOpen = groups.length > 0 && !searching;
        if (allOpen) {
          for (var i = 0; i < groups.length; i += 1) {
            if (!expanded[groups[i].id]) { allOpen = false; break; }
          }
        }

        function toggle(id) {
          setExpanded(function (prev) {
            var next = Object.assign({}, prev);
            if (next[id]) delete next[id];
            else next[id] = true;
            saveExpanded(next);
            return next;
          });
        }

        function toggleAll() {
          if (allOpen) {
            setExpanded({});
            saveExpanded({});
            return;
          }
          var next = {};
          for (var k = 0; k < groups.length; k += 1) next[groups[k].id] = true;
          setExpanded(next);
          saveExpanded(next);
        }

        function openItem(item) {
          setError('');
          try {
            var layout = layoutRef.current;
            if (!layout || typeof layout.selectPanel !== 'function') {
              throw new Error('layout service unavailable');
            }
            layout.selectPanel(item.id);
          } catch (e) {
            setError(t.fail + ' (' + item.id + ')');
            try { console.error('[dsh-sidebar-keeper] failed to open panel', item.id, e); } catch (err) { /* ignore */ }
          }
        }

        function mutateConfig(next) {
          setConfig(next);
          saveConfig(next);
          try { window.dispatchEvent(new Event('dsh-sidebar-keeper-config')); } catch (e) { /* ignore */ }
        }

        // Every write starts from the latest saved config instead of this
        // render's `config` closure. Several clicks can be handled before
        // React re-renders; using the closure would let a later click
        // overwrite the edits saved by an earlier one (same tick).
        function updateConfig(updater) {
          var base = loadConfig(zh);
          var next = updater(base);
          if (!next) return false;
          mutateConfig(next);
          return true;
        }

        function openManage() {
          setManageError('');
          setNewName('');
          setPickFor(null);
          setOpenCats({});
          setEditingId(null);
          setManageOpen(true);
        }

        function closeManage() {
          setManageOpen(false);
          setManageError('');
          setNewName('');
          setPickFor(null);
          setEditingId(null);
        }

        function addCategory() {
          var name = newName.trim().slice(0, 24);
          if (!name) return;
          if (name === t.keepTitle) {
            setManageError(t.duplicate);
            return;
          }
          var created = updateConfig(function (base) {
            for (var i = 0; i < base.categories.length; i += 1) {
              if (base.categories[i].name === name) return null;
            }
            var categories = base.categories.slice();
            var index = -1;
            for (var j = 0; j < categories.length; j += 1) {
              if (categories[j].id === OTHER_ID) { index = j; break; }
            }
            var id = newCategoryId();
            while (base.categories.some(function (c) { return c.id === id; })) id = newCategoryId();
            var added = { id: id, name: name };
            if (index >= 0) categories.splice(index, 0, added);
            else categories.push(added);
            return { categories: categories, assign: base.assign, order: cloneOrder(base.order) };
          });
          if (!created) {
            setManageError(t.duplicate);
            return;
          }
          setNewName('');
          setManageError('');
        }

        function renameCategory(id, name) {
          var clean = name.trim().slice(0, 24);
          if (!clean) return false;
          if (clean === t.keepTitle) {
            setManageError(t.duplicate);
            return false;
          }
          var renamed = updateConfig(function (base) {
            for (var i = 0; i < base.categories.length; i += 1) {
              var c = base.categories[i];
              if (c.id !== id && c.name === clean) return null;
            }
            var categories = base.categories.map(function (c) {
              return c.id === id ? { id: c.id, name: clean } : c;
            });
            return { categories: categories, assign: base.assign, order: cloneOrder(base.order) };
          });
          if (renamed) setManageError('');
          else setManageError(t.duplicate);
          return renamed;
        }

        function deleteCategory(id) {
          if (id === OTHER_ID) return;
          updateConfig(function (base) {
            var categories = base.categories.filter(function (c) { return c.id !== id; });
            var assign = {};
            for (var key in base.assign) {
              if (!Object.prototype.hasOwnProperty.call(base.assign, key)) continue;
              if (base.assign[key] !== id) assign[key] = base.assign[key];
            }
            var removedOrder = cloneOrder(base.order);
            delete removedOrder.cats[id];
            return { categories: categories, assign: assign, order: removedOrder };
          });
          setExpanded(function (prev) {
            if (!prev[id]) return prev;
            var next = Object.assign({}, prev);
            delete next[id];
            saveExpanded(next);
            return next;
          });
          setPickFor(function (cur) { return cur === id ? null : cur; });
          setEditingId(function (cur) { return cur === id ? null : cur; });
          setOpenCats(function (prev) {
            if (!prev[id]) return prev;
            var next = Object.assign({}, prev);
            delete next[id];
            return next;
          });
          setManageError('');
        }

        function assignPanel(panelId, groupId) {
          updateConfig(function (base) {
            var assign = Object.assign({}, base.assign);
            if (groupId === OTHER_ID) {
              // The three originally fixed entries are migrated back to "Keep"
              // whenever their key is missing, so moving them out must leave an
              // explicit "other" assignment behind.
              if (KEEP_IDS[panelId]) assign[panelId] = OTHER_ID;
              else delete assign[panelId];
            } else {
              assign[panelId] = groupId;
            }
            var order = cloneOrder(base.order);
            order.keep = order.keep.filter(function (id) { return id !== panelId; });
            for (var ck in order.cats) {
              if (Object.prototype.hasOwnProperty.call(order.cats, ck)) {
                order.cats[ck] = order.cats[ck].filter(function (id) { return id !== panelId; });
              }
            }
            if (groupId === KEEP_GROUP_ID) {
              order.keep.push(panelId);
            } else {
              var bucket = groupId === OTHER_ID ? OTHER_ID : groupId;
              order.cats[bucket] = (order.cats[bucket] || []).concat([panelId]);
            }
            if (order.keep.indexOf(PANEL_ID) < 0) order.keep.push(PANEL_ID);
            return { categories: base.categories, assign: assign, order: order };
          });
          setManageError('');
        }

        function moveMember(catId, panelId, delta) {
          updateConfig(function (base) {
            var isKeep = catId === KEEP_GROUP_ID;
            var current = readEntries(slots);
            var ids = [];
            for (var i = 0; i < current.length; i += 1) {
              if (groupOf(base, current[i].id) === catId) ids.push(current[i].id);
            }
            if (isKeep) ids.push(PANEL_ID);
            var saved = isKeep ? (base.order && base.order.keep) : (base.order && base.order.cats && base.order.cats[catId]);
            var list = orderBySaved(saved, ids);
            var index = list.indexOf(panelId);
            var target = index + delta;
            if (index < 0 || target < 0 || target >= list.length) return null;
            var tmp = list[index];
            list[index] = list[target];
            list[target] = tmp;
            var order = cloneOrder(base.order);
            if (isKeep) {
              order.keep = list;
              if (order.keep.indexOf(PANEL_ID) < 0) order.keep.push(PANEL_ID);
            } else {
              order.cats[catId] = list;
            }
            return { categories: base.categories, assign: base.assign, order: order };
          });
        }

        function moveCategory(catId, delta) {
          updateConfig(function (base) {
            var ids = [];
            for (var i = 0; i < base.categories.length; i += 1) {
              if (base.categories[i].id !== OTHER_ID) ids.push(base.categories[i].id);
            }
            var index = ids.indexOf(catId);
            var target = index + delta;
            if (index < 0 || target < 0 || target >= ids.length) return null;
            var tmp = ids[index];
            ids[index] = ids[target];
            ids[target] = tmp;
            var byId = {};
            for (var j = 0; j < base.categories.length; j += 1) byId[base.categories[j].id] = base.categories[j];
            var next = [];
            for (var k = 0; k < ids.length; k += 1) next.push(byId[ids[k]]);
            var other = byId[OTHER_ID] || null;
            if (other) next.push(other);
            return { categories: next, assign: base.assign, order: cloneOrder(base.order) };
          });
        }

        function resetDefaults() {
          mutateConfig(defaultConfig(zh));
          setExpanded({});
          saveExpanded({});
          setManageError('');
          setNewName('');
          setPickFor(null);
          setOpenCats({});
          setEditingId(null);
        }

        function toggleCategory(id) {
          setOpenCats(function (prev) {
            var next = Object.assign({}, prev);
            if (next[id]) delete next[id];
            else next[id] = true;
            return next;
          });
        }

        function countInGroup(groupId) {
          var n = 0;
          for (var i = 0; i < entries.length; i += 1) {
            if (groupOf(config, entries[i].id) === groupId) n += 1;
          }
          return n;
        }

        var manageDialog = null;
        if (manageOpen) {
          manageDialog = h('div', {
            className: 'sfx-modalBackdrop',
            onMouseDown: function (e) { if (e.target === e.currentTarget) closeManage(); }
          },
            h('div', {
              className: 'sfx-modal',
              role: 'dialog',
              'aria-modal': 'true',
              'aria-labelledby': 'sfx-manage-title'
            },
              h('div', { className: 'sfx-modalHead' },
                h('h2', { className: 'sfx-modalTitle', id: 'sfx-manage-title' }, t.manageTitle),
                h('button', {
                  type: 'button',
                  className: 'sfx-modalClose',
                  'aria-label': t.close,
                  title: t.close,
                  onClick: closeManage
                }, '×')
              ),
              h('div', { className: 'sfx-modalBody' },
                manageError ? h('div', { className: 'sfx-modalError', role: 'alert' }, manageError) : null,
                h('section', null,
                  h('div', { className: 'sfx-sectionLabel' }, t.categories),
                  h('div', { className: 'sfx-hint' }, t.keepHint),
                  h('div', { className: 'sfx-catCards' }, [{ id: KEEP_GROUP_ID, name: t.keepTitle }].concat(config.categories).map(function (cat) {
                    var isOther = cat.id === OTHER_ID;
                    var isKeep = cat.id === KEEP_GROUP_ID;
                    var members = entries.filter(function (item) { return groupOf(config, item.id) === cat.id; });
                    if (isKeep) members.push({ id: PANEL_ID, virtual: true });
                    members = sortItemsByOrder(members, isKeep ? (config.order && config.order.keep) : (config.order && config.order.cats && config.order.cats[cat.id]));
                    var candidates = isOther ? [] : entries.filter(function (item) { return groupOf(config, item.id) !== cat.id; });
                    var picking = pickFor === cat.id;
                    var open = !!openCats[cat.id];
                    var editing = editingId === cat.id;
                    var sortableCats = [];
                    for (var sc = 0; sc < config.categories.length; sc += 1) {
                      if (config.categories[sc].id !== OTHER_ID) sortableCats.push(config.categories[sc].id);
                    }
                    var catIndex = sortableCats.indexOf(cat.id);
                    var catCanSort = !isKeep && !isOther && !editing && catIndex >= 0;
                    return h('div', { className: 'sfx-catCard', key: cat.id },
                      h('div', { className: 'sfx-catCardHead' },
                        editing
                          ? h('div', { className: 'sfx-catInputRow' },
                              h(CategoryNameInput, {
                                name: cat.name,
                                label: t.renameLabel,
                                onRename: function (value) { return renameCategory(cat.id, value); },
                                onDone: function () { setEditingId(null); },
                                onCancel: function () { setEditingId(null); }
                              })
                            )
                          : h('button', {
                              type: 'button',
                              className: 'sfx-catFold',
                              'aria-expanded': open ? 'true' : 'false',
                              'aria-label': cat.name + ' · ' + t.toggleCategory,
                              onClick: function () { toggleCategory(cat.id); }
                            },
                              h('svg', {
                                className: 'sfx-catChevron',
                                width: 14,
                                height: 14,
                                viewBox: '0 0 24 24',
                                fill: 'none',
                                stroke: 'currentColor',
                                strokeWidth: 2.2,
                                strokeLinecap: 'round',
                                strokeLinejoin: 'round',
                                'aria-hidden': 'true'
                              }, h('path', { d: 'M9 6l6 6-6 6' })),
                              h('span', { className: 'sfx-catName' }, cat.name)
                            ),
                        h('span', { className: 'sfx-catCount' }, t.count(members.length)),
                        catCanSort ? h('button', {
                          type: 'button',
                          className: 'sfx-catMove',
                          'aria-label': t.moveCatUp + ' ' + cat.name,
                          title: t.moveCatUp,
                          disabled: catIndex <= 0,
                          onClick: function () { moveCategory(cat.id, -1); }
                        }, '↑') : null,
                        catCanSort ? h('button', {
                          type: 'button',
                          className: 'sfx-catMove',
                          'aria-label': t.moveCatDown + ' ' + cat.name,
                          title: t.moveCatDown,
                          disabled: catIndex >= sortableCats.length - 1,
                          onClick: function () { moveCategory(cat.id, 1); }
                        }, '↓') : null,
                        isOther || isKeep || editing ? null : h('button', {
                          type: 'button',
                          className: 'sfx-catEdit',
                          'aria-label': t.editLabel + ' ' + cat.name,
                          title: t.editLabel,
                          onClick: function () { setEditingId(cat.id); setPickFor(null); }
                        }, strokeIcon(15, [
                          h('path', { key: 'a', d: 'M4 20h4l10.5-10.5a2 2 0 0 0 0-2.8l-1.2-1.2a2 2 0 0 0-2.8 0L4 16v4z' }),
                          h('path', { key: 'b', d: 'M13.5 6.5l4 4' })
                        ])),
                        isOther || isKeep || editing ? null : h('button', {
                          type: 'button',
                          className: 'sfx-catDelete',
                          'aria-label': t.deleteLabel + ' ' + cat.name,
                          title: t.deleteTitle,
                          onClick: function () { deleteCategory(cat.id); }
                        }, strokeIcon(15, [
                          h('path', { key: 'a', d: 'M4 7h16' }),
                          h('path', { key: 'b', d: 'M9.5 7V4.8h5V7' }),
                          h('path', { key: 'c', d: 'M6.5 7l.8 12.2h9.4L17.5 7' }),
                          h('path', { key: 'd', d: 'M10 11v5' }),
                          h('path', { key: 'e', d: 'M14 11v5' })
                        ]))
                      ),
                      open ? h('div', { className: 'sfx-catCardBody' },
                        members.length === 0
                          ? h('div', { className: 'sfx-catEmpty' }, isOther ? t.otherHint : isKeep ? t.keepEmpty : t.noItems)
                          : members.map(function (item, idx) {
                              var isPanel = item.id === PANEL_ID;
                              var label = isPanel ? t.nav : labelText(item);
                              return h('div', { className: 'sfx-memberRow', key: item.id },
                                h('span', { className: 'sfx-assignIcon', 'aria-hidden': 'true' }, strokeIcon(15, isPanel ? gridIconChildren() : entryIconChildren(item.id))),
                                h('span', { className: 'sfx-assignName', title: label }, label),
                                h('button', {
                                  type: 'button',
                                  className: 'sfx-memberMove',
                                  'aria-label': t.moveUp + ' ' + label,
                                  title: t.moveUp,
                                  disabled: idx <= 0,
                                  onClick: function () { moveMember(cat.id, item.id, -1); }
                                }, '↑'),
                                h('button', {
                                  type: 'button',
                                  className: 'sfx-memberMove',
                                  'aria-label': t.moveDown + ' ' + label,
                                  title: t.moveDown,
                                  disabled: idx >= members.length - 1,
                                  onClick: function () { moveMember(cat.id, item.id, 1); }
                                }, '↓'),
                                isOther || isPanel ? null : h('button', {
                                  type: 'button',
                                  className: 'sfx-memberRemove',
                                  'aria-label': t.removeLabel + ' ' + label,
                                  title: isKeep ? t.keepRemoveTitle : t.removeTitle,
                                  onClick: function () { assignPanel(item.id, OTHER_ID); }
                                }, '×')
                              );
                            }),
                        isOther ? null : h('div', { className: 'sfx-catFoot' },
                          h('button', {
                            type: 'button',
                            className: 'sfx-addToggle',
                            'aria-expanded': picking ? 'true' : 'false',
                            onClick: function () { setPickFor(function (cur) { return cur === cat.id ? null : cat.id; }); }
                          }, (picking ? '− ' : '+ ') + (picking ? t.close : t.addPanel))
                        ),
                        !isOther && picking ? h('div', { className: 'sfx-picker' },
                          candidates.length === 0
                            ? h('span', { className: 'sfx-catHint' }, t.allAdded)
                            : candidates.map(function (item) {
                                var label = labelText(item);
                                return h('button', {
                                  type: 'button',
                                  className: 'sfx-pickItem',
                                  key: item.id,
                                  title: label,
                                  onClick: function () { assignPanel(item.id, cat.id); }
                                },
                                  strokeIcon(14, entryIconChildren(item.id)),
                                  h('span', null, label)
                                );
                              })
                        ) : null
                      ) : null
                    );
                  })),
                  h('div', { className: 'sfx-newRow' },
                    h('input', {
                      type: 'text',
                      className: 'sfx-textInput',
                      value: newName,
                      maxLength: 24,
                      placeholder: t.newCategory,
                      'aria-label': t.newCategory,
                      spellCheck: false,
                      onChange: function (e) {
                        setNewName(e.target.value);
                        if (manageError) setManageError('');
                      },
                      onKeyDown: function (e) {
                        if (e.key === 'Enter') { e.preventDefault(); addCategory(); }
                      }
                    }),
                    h('button', {
                      type: 'button',
                      className: 'sfx-primary',
                      disabled: !newName.trim(),
                      onClick: addCategory
                    }, t.addCategory)
                  )
                )
              ),
              h('div', { className: 'sfx-modalFoot' },
                h('button', { type: 'button', className: 'sfx-reset', onClick: resetDefaults }, t.reset),
                h('button', { type: 'button', className: 'sfx-primary', onClick: closeManage }, t.done)
              )
            )
          );
        }

        return h('div', { className: 'sfx-page' },
          h('style', null, PAGE_CSS),
          h('div', { className: 'sfx-wrap' },
            h('header', { className: 'sfx-head' },
              h('div', { className: 'sfx-headMain' },
                h('span', { className: 'sfx-mark', 'aria-hidden': 'true' }, strokeIcon(20, gridIconChildren())),
                h('div', { className: 'sfx-headText' },
                  h('h1', { className: 'sfx-title' }, t.title)
                )
              ),
              h('button', {
                type: 'button',
                className: 'sfx-manage',
                onClick: openManage
              },
                strokeIcon(15, [
                  h('path', { key: 'a', d: 'M4 7h8' }),
                  h('path', { key: 'b', d: 'M16 7h4' }),
                  h('circle', { key: 'c', cx: 14, cy: 7, r: 2 }),
                  h('path', { key: 'd', d: 'M4 12h3' }),
                  h('path', { key: 'e', d: 'M11 12h9' }),
                  h('circle', { key: 'f', cx: 9, cy: 12, r: 2 }),
                  h('path', { key: 'g', d: 'M4 17h10' }),
                  h('path', { key: 'h', d: 'M18 17h2' }),
                  h('circle', { key: 'i', cx: 16, cy: 17, r: 2 })
                ]),
                h('span', null, t.manage)
              )
            ),
            h('div', { className: 'sfx-toolbar' },
              h('div', { className: 'sfx-search' },
                strokeIcon(16, [
                  h('circle', { key: 'a', cx: 10.8, cy: 10.8, r: 6 }),
                  h('path', { key: 'b', d: 'M15.3 15.3L20.5 20.5' })
                ]),
                h('input', {
                  type: 'text',
                  className: 'sfx-searchInput',
                  value: query,
                  placeholder: t.search,
                  'aria-label': t.search,
                  spellCheck: false,
                  onChange: function (e) { setQuery(e.target.value); }
                }),
                query ? h('button', {
                  type: 'button',
                  className: 'sfx-clear',
                  'aria-label': t.clear,
                  title: t.clear,
                  onClick: function () { setQuery(''); }
                }, '×') : null
              ),
              !searching && groups.length > 0 ? h('button', {
                type: 'button',
                className: 'sfx-ghost',
                onClick: toggleAll
              }, allOpen ? t.collapseAll : t.expandAll) : null
            ),
            error ? h('div', { className: 'sfx-error', role: 'alert' }, error) : null,
            groups.length === 0
              ? h('div', { className: 'sfx-empty' }, searching ? t.noMatch : t.empty)
              : h('div', { className: 'sfx-groups' }, groups.map(function (group) {
                  var open = searching || !!expanded[group.id];
                  var panelId = 'sfx-group-' + group.id;
                  var headChildren = [
                    h('svg', {
                      key: 'chevron',
                      className: 'sfx-chevron',
                      width: 16,
                      height: 16,
                      viewBox: '0 0 24 24',
                      fill: 'none',
                      stroke: 'currentColor',
                      strokeWidth: 2,
                      strokeLinecap: 'round',
                      strokeLinejoin: 'round',
                      'aria-hidden': 'true'
                    }, h('path', { d: 'M9 6l6 6-6 6' })),
                    h('span', { key: 'title', className: 'sfx-group-title' }, group.title),
                    h('span', { key: 'count', className: 'sfx-count' }, t.count(group.items.length))
                  ];
                  var body = h('div', { className: 'sfx-group-body', id: panelId, hidden: !open },
                    h('div', { className: 'sfx-grid' }, group.items.map(function (item) {
                      var label = labelText(item);
                      return h('button', {
                        key: item.id,
                        type: 'button',
                        className: 'sfx-entry',
                        title: label,
                        onClick: function () { openItem(item); }
                      },
                        h('span', { className: 'sfx-entry-icon', 'aria-hidden': 'true' }, strokeIcon(18, entryIconChildren(item.id))),
                        h('span', { className: 'sfx-entry-label' }, label),
                        h('svg', {
                          className: 'sfx-entry-arrow',
                          width: 14,
                          height: 14,
                          viewBox: '0 0 24 24',
                          fill: 'none',
                          stroke: 'currentColor',
                          strokeWidth: 2,
                          strokeLinecap: 'round',
                          strokeLinejoin: 'round',
                          'aria-hidden': 'true'
                        }, h('path', { d: 'M9 6l6 6-6 6' }))
                      );
                    }))
                  );
                  return h('section', { key: group.id, className: 'sfx-group' },
                    searching
                      ? h('div', { className: 'sfx-group-head sfx-group-headStatic' }, headChildren)
                      : h('button', {
                          type: 'button',
                          className: 'sfx-group-head',
                          'aria-expanded': open ? 'true' : 'false',
                          'aria-controls': panelId,
                          onClick: function () { toggle(group.id); }
                        }, headChildren),
                    body
                  );
                }))
          ),
          manageDialog
        );
      }

      slots.inject('sidebar.panellist', function () {
        return slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 1.5,
          label: function () { return text(isZh()).nav; }
        }, FolderIcon);
      });

      slots.inject('main', function () {
        return slots.register({
          name: 'main',
          key: PANEL_ID
        }, FoldersPanel);
      });
    }

    return {
      inject: ['slots'],
      apply: apply
    };
  }
});
