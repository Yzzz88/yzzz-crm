import { ArrowRight } from "@/lib/ui/icons";
import type { NavDestination, sidebarGroups } from "./registry";

const sections = [
  ["概览", [["/app", "首页概览"]]],
  ["Agent 操作 CRM", [
    ["/app/ai/workbench", "Agent–CRM 工作台"], ["/app/ai/followups", "跟进流程"],
    ["/app/ai/memory", "客户记忆与规则"], ["/app/ai/evals", "本体论与评测基准"],
  ]],
  ["客户服务", [
    ["/app/inbox", "会话收件箱"], ["/app/radar", "风险雷达"], ["/app/agenda", "日程预约"],
    ["/app/templates", "快速回复"],
  ]],
  ["销售日常", [
    ["/app/kanban", "销售漏斗"], ["/app/contacts", "联系人"], ["/app/tasks", "跟进任务"],
  ]],
  ["分析与设置", [["/app/metrics", "指标分析"], ["/app/settings", "工作区设置"]]],
] as const;

export function merchantSidebar(visible: NavDestination[], groups: ReturnType<typeof sidebarGroups>) {
  type Item = Pick<NavDestination, "href" | "label" | "icon" | "healthDot">;
  const links = new Map<string, Item>(visible.map(item => [item.href, item]));
  for (const { group } of groups) {
    if (group.hub) links.set(group.hub.href, { ...group.hub, icon: ArrowRight });
  }
  const result: { group: { id: string; label: string; hub: undefined }; items: Item[] }[] = sections.map(([label, entries]) => ({
    group: { id: label, label, hub: undefined },
    items: entries.flatMap(([href, title]) => {
      const item = links.get(href);
      if (!item) return [];
      links.delete(href);
      return [{ ...item, label: title }];
    }),
  })).filter(section => section.items.length);
  if (links.size) result.push({
    group: { id: "更多功能", label: "更多功能", hub: undefined },
    items: [...links.values()],
  });
  return result;
}
