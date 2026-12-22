"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { toast } from "sonner";
import type { AdminRole } from "@/lib/auth/session";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form-controls";
import { Badge } from "@/components/ui/primitives";
import {
  inviteAdminUserAction,
  toggleUserActiveAction,
  updateUserRoleAction,
} from "@/server/actions/admin";

export type AdminUserRow = {
  id: string;
  full_name: string;
  email: string;
  role_name: AdminRole;
  is_active: boolean;
  created_at: string;
};

export type ActivityLogRow = {
  id: string;
  action: string;
  entity: string;
  created_at: string;
  actor_name: string;
};

export function UsersManager({
  initialUsers,
  activityLog,
  currentUserId,
}: {
  initialUsers: AdminUserRow[];
  activityLog: ActivityLogRow[];
  currentUserId: string;
}) {
  const router = useRouter();
  const [users, setUsers] = useState(initialUsers);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteName, setInviteName] = useState("");
  const [inviteRole, setInviteRole] = useState<AdminRole>("editor");
  const [inviting, setInviting] = useState(false);

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviting(true);
    try {
      const res = await inviteAdminUserAction({
        email: inviteEmail,
        fullName: inviteName,
        roleName: inviteRole,
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      setInviteEmail("");
      setInviteName("");
      setInviteRole("editor");
      toast.success("Admin invitation sent");
      router.refresh();
    } finally {
      setInviting(false);
    }
  };

  const changeRole = async (userId: string, roleName: AdminRole) => {
    const res = await updateUserRoleAction(userId, roleName);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, role_name: roleName } : u)));
    toast.success("Role updated");
    router.refresh();
  };

  const toggleActive = async (user: AdminUserRow) => {
    const next = !user.is_active;
    const res = await toggleUserActiveAction(user.id, next);
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, is_active: next } : u)));
    toast.success(next ? "User activated" : "User deactivated");
    router.refresh();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl md:text-3xl">User Management & Audit Log</h1>
        <p className="mt-1 text-sm text-muted">
          Invite staff administrators, assign roles, manage account status, and review the audit trail.
        </p>
      </div>

      <form
        onSubmit={handleInvite}
        className="grid gap-3 rounded-[var(--radius-card)] border border-line bg-white p-5 shadow-[var(--shadow-soft)] sm:grid-cols-4"
      >
        <Input
          value={inviteName}
          onChange={(e) => setInviteName(e.target.value)}
          placeholder="Full name"
          required
          className="min-h-11"
        />
        <Input
          type="email"
          value={inviteEmail}
          onChange={(e) => setInviteEmail(e.target.value)}
          placeholder="staff@school.edu.gh"
          required
          className="min-h-11"
        />
        <Select
          value={inviteRole}
          onChange={(e) => setInviteRole(e.target.value as AdminRole)}
          className="min-h-11"
        >
          <option value="editor">Editor</option>
          <option value="admin">Admin</option>
          <option value="super_admin">Super Admin</option>
        </Select>
        <Button type="submit" variant="gold" size="sm" disabled={inviting}>
          <UserPlus className="size-4" /> {inviting ? "Inviting…" : "Invite User"}
        </Button>
      </form>

      <div className="overflow-x-auto rounded-[var(--radius-card)] border border-line bg-white shadow-[var(--shadow-soft)]">
        <table className="w-full min-w-[42rem] text-left text-sm">
          <thead className="border-b border-line bg-bg text-xs uppercase tracking-wider text-muted">
            <tr>
              <th className="px-5 py-3.5">User</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {users.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-5 py-10 text-center text-muted">No admin profiles found.</td>
              </tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="hover:bg-bg/60">
                  <td className="px-5 py-4">
                    <span className="block font-semibold text-primary">
                      {u.full_name} {u.id === currentUserId && <span className="text-xs font-normal text-muted">(You)</span>}
                    </span>
                    <span className="text-xs text-muted">{u.email}</span>
                  </td>
                  <td className="px-5 py-4">
                    <select
                      value={u.role_name}
                      disabled={u.id === currentUserId}
                      onChange={(e) => changeRole(u.id, e.target.value as AdminRole)}
                      aria-label={`Role for ${u.full_name}`}
                      className="rounded-lg border border-line bg-white px-2.5 py-1.5 text-xs font-semibold text-primary disabled:opacity-60"
                    >
                      <option value="editor">Editor</option>
                      <option value="admin">Admin</option>
                      <option value="super_admin">Super Admin</option>
                    </select>
                  </td>
                  <td className="px-5 py-4">
                    <Badge tone={u.is_active ? "gold" : "navy"}>{u.is_active ? "Active" : "Inactive"}</Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <button
                      type="button"
                      onClick={() => toggleActive(u)}
                      disabled={u.id === currentUserId && u.is_active}
                      className="text-xs font-semibold text-primary underline hover:text-accent-600 disabled:opacity-40"
                    >
                      {u.is_active ? "Deactivate" : "Reactivate"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]">
        <h2 className="text-lg">Activity Audit Log</h2>
        {activityLog.length === 0 ? (
          <p className="mt-4 text-sm text-muted">No recorded activity yet.</p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="border-b border-line text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="py-2.5 pr-4">Action</th>
                  <th className="py-2.5 pr-4">Entity</th>
                  <th className="py-2.5 pr-4">Actor</th>
                  <th className="py-2.5 text-right">When</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {activityLog.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 pr-4 font-medium text-primary">{a.action}</td>
                    <td className="py-3 pr-4 font-mono text-xs text-muted">{a.entity}</td>
                    <td className="py-3 pr-4 text-muted">{a.actor_name}</td>
                    <td className="py-3 text-right text-xs text-muted">
                      {formatDistanceToNow(new Date(a.created_at), { addSuffix: true })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
