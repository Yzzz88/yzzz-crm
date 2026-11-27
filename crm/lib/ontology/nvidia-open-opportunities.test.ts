import { describe, expect, it } from "vitest";
import { parseVerifiedTotal } from "./nvidia-open-opportunities";

const expected = { opportunity_count: 4, total_cents: 9690000 };
const event = (row: typeof expected) => "data: " + JSON.stringify({
  type: "result",
  answer: { sql_code: "SELECT COUNT(*), SUM(value_cents) FROM open_cny_opportunities", sql_response_from_db: [JSON.stringify([row])] },
}) + "\r\n\r\n";
const done = "data: [DONE]\r\n\r\n";

describe("NVIDIA SQL result verification", () => {
  it("reads the executed database row even when the text answer contains no numbers", () => {
    expect(parseVerifiedTotal(event(expected) + done, expected)).toEqual(expected);
  });
  it("rejects a result from a different scope or currency calculation", () => {
    expect(() => parseVerifiedTotal(event({ ...expected, total_cents: 96900 }) + done, expected)).toThrow();
  });
  it("rejects interrupted streams, duplicate results and upstream errors", () => {
    for (const stream of [event(expected), event(expected) + event(expected) + done, 'data: {"type":"error"}\n\n' + done]) {
      expect(() => parseVerifiedTotal(stream, expected)).toThrow();
    }
  });
});
