import { LoaderCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Full-page spinner, or the error with a retry once loading has failed. */
export function LoadState({ error, onRetry }: { error: string | null; onRetry: () => void }) {
  return (
    <div className="flex h-dvh flex-col items-center justify-center gap-5 bg-background p-6 text-center text-foreground">
      {error ? (
        <>
          <p role="alert" className="max-w-sm text-[16px] font-semibold">{error}</p>
          <Button size="lg" onClick={onRetry}>Try again</Button>
        </>
      ) : (
        <LoaderCircle aria-label="Loading" className="size-7 animate-spin text-primary" />
      )}
    </div>
  );
}
