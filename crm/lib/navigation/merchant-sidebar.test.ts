import { expect, it } from "vitest";
import { merchantSidebar } from "./merchant-sidebar";
import { searchable, sidebarGroups } from "./registry";

for (const role of ["viewer", "agent", "manager", "admin"] as const) {
  for (const preset of ["completa", "simplificada"] as const) {
    it(`preserves authorized destinations for ${role} / ${preset}`, () => {
      const visible = searchable(false, role, { preset });
      const groups = sidebarGroups(false, role, { preset });
      const expected = new Set([...visible.map(d => d.href), ...groups.flatMap(g => g.group.hub ? [g.group.hub.href] : [])]);
      const links = merchantSidebar(visible, groups).flatMap(g => g.items.map(i => i.href));
      expect(new Set(links)).toEqual(expected);
      expect(links).toHaveLength(expected.size);
    });
  }
}
