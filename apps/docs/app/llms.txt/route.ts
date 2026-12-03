import { llmsIndexExtras } from "@/lib/llms-content";
import { docsLlms } from "@/lib/source";

export const revalidate = false;

export async function GET() {
  const res = (await docsLlms.serve("/llms.txt"))!;
  const text = await res.text();
  return new Response(`${text.trimEnd()}\n${llmsIndexExtras()}`, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
