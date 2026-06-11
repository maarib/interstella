// picker.js — Body Library panel: renders the catalog into collapsible groups,
// handles search, and fires an onAdd(catalogEntry) callback when the user
// clicks the + button on a body row.

import { CATALOG, GROUP_ORDER, GROUP_COLLAPSED_DEFAULT,
         TYPE_META, formatMass, formatMassShort, DOMINANT_THRESHOLD } from '../physics/catalog.js';

export function initPicker({ onAdd }) {
  const container = document.getElementById('library-groups');
  const searchEl  = document.getElementById('library-search');


  // Build group → entries map in display order
  const groupMap = new Map();
  for (const g of GROUP_ORDER) groupMap.set(g, []);
  for (const entry of CATALOG) {
    if (groupMap.has(entry.group)) groupMap.get(entry.group).push(entry);
  }

  // Track collapsed state per group
  const collapsed = { ...GROUP_COLLAPSED_DEFAULT };

  function render(query = '') {
    const q = query.toLowerCase().trim();
    container.innerHTML = '';

    for (const groupName of GROUP_ORDER) {
      const allEntries = groupMap.get(groupName) ?? [];
      const entries = q
        ? allEntries.filter(e =>
            e.name.toLowerCase().includes(q) ||
            e.description.toLowerCase().includes(q) ||
            (e.tags ?? []).some(t => t.includes(q)))
        : allEntries;

      if (!entries.length) continue;

      const isCollapsed = !q && collapsed[groupName];

      const groupEl = document.createElement('div');
      groupEl.className = `lib-group${isCollapsed ? ' collapsed' : ''}`;

      // Group header
      const header = document.createElement('div');
      header.className = 'lib-group-header';
      header.innerHTML = `
        <span class="lib-group-name">${groupName}</span>
        <span style="display:flex;align-items:center;gap:4px">
          <span class="lib-group-count">${entries.length}</span>
          <span class="lib-group-chevron">›</span>
        </span>`;
      header.addEventListener('click', () => {
        if (q) return; // don't collapse during search
        collapsed[groupName] = !collapsed[groupName];
        groupEl.classList.toggle('collapsed', collapsed[groupName]);
      });
      groupEl.appendChild(header);

      // Items list
      const itemsEl = document.createElement('div');
      itemsEl.className = 'lib-group-items';
      // Set explicit max-height so the CSS transition works
      itemsEl.style.maxHeight = isCollapsed ? '0' : `${entries.length * 36}px`;

      for (const entry of entries) {
        const meta = TYPE_META[entry.type] ?? { badge: entry.type, cls: 'badge-planet' };
        const dominant = entry.mass >= DOMINANT_THRESHOLD;
        const swatchColor = '#' + entry.color.toString(16).padStart(6, '0');

        const row = document.createElement('div');
        row.className = `lib-item${dominant ? ' dominant' : ''}`;
        row.title = entry.description;
        row.innerHTML = `
          <span class="lib-swatch" style="background:${swatchColor};color:${swatchColor}"></span>
          <span class="lib-name">${entry.name}</span>
          <span class="lib-badge ${meta.cls}">${meta.badge}</span>
          <span class="lib-mass" title="${formatMass(entry.mass)}">${formatMassShort(entry.mass)}</span>
          <button class="lib-add" title="Add to simulation" aria-label="Add ${entry.name}">+</button>`;

        row.querySelector('.lib-add').addEventListener('click', e => {
          e.stopPropagation();
          onAdd(entry);
        });

        itemsEl.appendChild(row);
      }

      groupEl.appendChild(itemsEl);
      container.appendChild(groupEl);

      // Update max-height after adding children (for open groups)
      if (!isCollapsed) {
        itemsEl.style.maxHeight = `${entries.length * 36 + 8}px`;
      }

      // Sync height on header toggle
      header.addEventListener('click', () => {
        if (q) return;
        const open = !groupEl.classList.contains('collapsed');
        itemsEl.style.maxHeight = open ? `${entries.length * 36 + 8}px` : '0';
      });
    }
  }

  // Debounced search
  let searchTimer = null;
  searchEl.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => render(searchEl.value), 120);
  });

  render(); // initial render
}
