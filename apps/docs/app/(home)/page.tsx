import Link from "next/link";
import { ButtonPreview } from "@/components/button-preview";

export default function HomePage() {
  return (
    <div className="mx-auto flex max-w-2xl flex-1 flex-col justify-center gap-6 px-6 py-16">
      <h1 className="text-3xl font-bold">Goodlam DS</h1>
      <p className="text-fd-muted-foreground">
        AI-first React design system. The Buttons below are the real
        @goodlam/react Button on --gd-button-* tokens.
      </p>
      <ButtonPreview />
      <p>
        Open{" "}
        <Link href="/docs" className="font-medium underline">
          /docs
        </Link>
        .
      </p>
    </div>
  );
}
