import { Badge } from "./badge";

export function TrustChips({
  trustScore,
  speedScore,
}: {
  trustScore?: number | null;
  speedScore?: number | null;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {trustScore != null && (
        <Badge variant="trust">Trust {Math.round(trustScore * 100)}%</Badge>
      )}
      {speedScore != null && <Badge>Speed {Math.round(speedScore * 100)}%</Badge>}
    </div>
  );
}
