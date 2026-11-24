import { randomUUID } from "node:crypto";
import { z } from "zod";

export const nvidiaQuestion = "当前人民币在途商机有几笔，合计多少元？";
const database = "yzzz_crm_demo_analytics";
const aggregate = z.object({
  opportunity_count: z.number().int().nonnegative().safe(),
  total_cents: z.number().int().safe(),
}).strict();
export type OpportunityTotal = z.infer<typeof aggregate>;

export function nvidiaEnabled(orgId: string) {
  return orgId === process.env.AUTO_ONTOLOGY_ORG_ID && Boolean(process.env.AUTO_ONTOLOGY_API_TOKEN && process.env.AUTO_ONTOLOGY_URL);
}

export function parseVerifiedTotal(stream: string, expected: OpportunityTotal) {
  let result: OpportunityTotal | undefined;
  for (const frame of stream.replace(/\r\n/g, "\n").split("\n\n")) {
    const data = frame.split("\n").filter(line => line.startsWith("data:")).map(line => line.slice(5).trimStart()).join("\n");
    if (!data) continue;
    if (data === "[DONE]") {
      if (result && result.opportunity_count === expected.opportunity_count && result.total_cents === expected.total_cents) return result;
      throw new Error("上游结果与当前权限下的 CRM 商机汇总不一致，或结果不完整");
    }
    const event = JSON.parse(data);
    if (event.type === "error") throw new Error("Auto Ontology 查询失败");
    if (event.type === "result") {
      const answer = event.answer;
      if (!answer?.sql_code || result || !Array.isArray(answer.sql_response_from_db) || answer.sql_response_from_db.length !== 1) throw new Error("缺少唯一的 SQL 查询结果");
      result = z.tuple([aggregate]).parse(JSON.parse(answer.sql_response_from_db[0]))[0];
    }
  }
  throw new Error("Auto Ontology 响应中断");
}

export async function queryNvidiaOpenOpportunities(orgId: string, expected: OpportunityTotal, signal?: AbortSignal) {
  if (!nvidiaEnabled(orgId)) throw new Error("此组织尚未连接 Auto Ontology");
  const url = new URL("/api/chat/completions", process.env.AUTO_ONTOLOGY_URL);
  if (url.protocol !== "https:" && !(url.protocol === "http:" && ["localhost","127.0.0.1","[::1]"].includes(url.hostname))) throw new Error("网关地址无效");
  const conversationId = randomUUID();
  const timeout = AbortSignal.timeout(180_000);
  const response = await fetch(url, {
    method: "POST", redirect: "error", cache: "no-store",
    signal: signal ? AbortSignal.any([timeout, signal]) : timeout,
    headers: { Authorization: `Bearer ${process.env.AUTO_ONTOLOGY_API_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      target_db: database, conversation_id: conversationId, prediction: false, question: nvidiaQuestion,
      evidence: "Use public.open_cny_opportunities. Every row is one open CNY opportunity. Return exactly one row with COUNT(*) AS opportunity_count and COALESCE(SUM(value_cents),0) AS total_cents. The amount is in fen. Do not join other tables.",
    }),
  });
  if (!response.ok) throw new Error(`Auto Ontology HTTP ${response.status}`);
  const result = parseVerifiedTotal(await response.text(), expected);
  return { ...result, provider: "NVIDIA Auto Ontology", database, conversationId };
}
