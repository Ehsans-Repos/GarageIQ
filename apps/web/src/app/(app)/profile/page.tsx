"use client";

import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@garageiq/ui";
import { userService } from "@/services/user.service";
import { useAuthStore } from "@/stores/auth-store";

export default function ProfilePage() {
  const router = useRouter();
  const token = useAuthStore((s) => s.accessToken);
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const { data: profile } = useQuery({
    queryKey: ["profile", token],
    queryFn: () => userService.me(token!),
    enabled: !!token,
  });

  return (
    <div className="px-4 py-6">
      <h1 className="font-display text-2xl font-bold">Profile</h1>
      {token ? (
        <>
          <p className="mt-4 text-on-surface-variant">{profile?.email ?? user?.email}</p>
          <p className="font-semibold">{profile?.full_name ?? user?.full_name}</p>
          <Button
            variant="ghost"
            className="mt-8 w-full text-error"
            onClick={() => {
              logout();
              router.push("/");
            }}
          >
            Log out
          </Button>
        </>
      ) : (
        <Button className="mt-8 w-full" onClick={() => router.push("/auth")}>
          Log in
        </Button>
      )}
    </div>
  );
}
