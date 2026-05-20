import { Badge } from "./badge";

const labels = {
  new: { text: "New listing", variant: "warning" as const },
  limited: { text: "Limited data", variant: "warning" as const },
  full: { text: "Verified profile", variant: "trust" as const },
};

export function ProfileCompletenessBadge({
  completeness,
}: {
  completeness: "new" | "limited" | "full";
}) {
  const config = labels[completeness];
  return <Badge variant={config.variant}>{config.text}</Badge>;
}
