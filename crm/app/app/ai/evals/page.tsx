import Link from "next/link";
import { redirect } from "next/navigation";
import { requireAuth, resolveActiveOrg } from "@/lib/auth/server";
import { roleAtLeast } from "@/lib/auth/types";
import { getOntology } from "@/lib/ontology/versions";

export const metadata = { title: "业务本体论与评测基准" };

export default async function EvalsPage() {
  const user = await requireAuth();
  const org = await resolveActiveOrg(user);
  if (!org || !roleAtLeast(org.role, "manager")) redirect("/403");
  const catalog = getOntology("1.0.0");
  return (
    <section className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div><h1 className="text-2xl font-semibold">业务本体论与评测基准</h1>
          <p className="text-sm text-muted-foreground">指标字典 · 语义层目录 v{catalog.version}</p></div>
        <Link href="/app/ai/workbench" className="rounded-md bg-primary px-4 py-2 text-primary-foreground">在工作台实测本体论查询</Link>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        {[["业务实体", catalog.entities.length], ["实体关系", catalog.relations.length], ["指标定义", catalog.metrics.length]].map(([label, count]) => (
          <div key={label} className="rounded-lg border bg-card p-4"><p className="text-sm text-muted-foreground">{label}</p><strong className="text-2xl">{count}</strong></div>
        ))}
      </div>
      <div className="overflow-x-auto rounded-lg border bg-card"><table className="w-full text-left text-sm">
        <caption className="p-4 text-left font-semibold">指标字典</caption>
        <thead><tr>{["指标", "定义", "状态"].map(label => <th key={label} className="border-b px-4 py-2">{label}</th>)}</tr></thead>
        <tbody>{catalog.metrics.map(metric => <tr key={metric.id}><td className="border-b p-4 font-mono">{metric.id}</td><td className="border-b p-4">{metric.definition}</td><td className="border-b p-4">{metric.status}</td></tr>)}</tbody>
      </table></div>
    </section>
  );
}
