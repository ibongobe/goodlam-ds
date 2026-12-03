import { DocsLayout } from "fumadocs-ui/layouts/docs";
import { DsToolbar } from "@/components/showcase/ds-toolbar";
import { baseOptions } from "@/lib/layout.shared";
import { source } from "@/lib/source";

export default function Layout({ children }: LayoutProps<"/docs">) {
  return (
    <DocsLayout tree={source.getPageTree()} {...baseOptions()}>
      <DsToolbar />
      {children}
    </DocsLayout>
  );
}
