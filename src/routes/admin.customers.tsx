import { createFileRoute } from "@tanstack/react-router";
import { AppShell } from "@/components/AppShell";
import { useAppState } from "@/context/app-state";
import { PageHeader, EmptyState } from "@/components/ui-bits";
import { Users } from "lucide-react";

export const Route = createFileRoute("/admin/customers")({
  component: AdminCustomers,
  head: () => ({ meta: [{ title: "Customers — Admin" }] }),
});

function AdminCustomers() {
  const { appointments } = useAppState();
  const customers = Array.from(
    new Map(appointments.map((a) => [a.ownerName, { name: a.ownerName, pet: a.petName, petType: a.petType, visits: appointments.filter((x) => x.ownerName === a.ownerName).length }])).values()
  );

  return (
    <AppShell requiredRole="admin">
      <PageHeader title="Customers" subtitle={`${customers.length} pet owners`} />
      {customers.length === 0 ? (
        <EmptyState icon={Users} title="No customers yet" description="When pet owners sign up, they'll appear here." />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card">
          <table className="w-full text-left text-sm">
            <thead className="bg-background/40 text-xs uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-5 py-3">Owner</th>
                <th className="px-5 py-3">Pet</th>
                <th className="px-5 py-3">Visits</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.map((c) => (
                <tr key={c.name} className="transition hover:bg-background/40">
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-sm">{c.name[0]}</div>
                      <span className="font-medium">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-muted-foreground">{c.pet} · {c.petType}</td>
                  <td className="px-5 py-3"><span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs text-primary">{c.visits}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </AppShell>
  );
}