import type { Metadata } from "next";
import { RouteStub } from "@/components/layout/RouteStub";
import { RequireAuth } from "@/features/family/auth/RequireAuth";

// Owner: Dev B. WEB-80..83
export const metadata: Metadata = { title: "Room with a friend" };

export default function RoomwithafriendPage() {
  return (
    <RequireAuth>
      <RouteStub
        title="Room with a friend"
        owner="Dev B"
        route="/my/room"
        srs="WEB-80..83"
        designs={["14-Room-With-a-Friend-Not-Open-Yet.jpg", "15-Room-With-a-Friend-Open-Pick-a-Friend.jpg", "16-Room-With-a-Friend-Pending.jpg", "17-Room-With-a-Friend-Matched.jpg", "18-Room-With-a-Friend-Declined.jpg", "19-Room-With-a-Friend-Closed.jpg"]}
      />
    </RequireAuth>
  );
}
