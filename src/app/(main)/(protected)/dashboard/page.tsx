import { headers } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus, Trash2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { createForm, deleteForm } from "@/app/actions/form";

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  // Ensure prisma is defined and has the form model
  if (!prisma || !prisma.form) {
    console.error("Prisma or Form model is undefined", { 
      hasPrisma: !!prisma, 
      models: prisma ? Object.keys(prisma) : [] 
    });
    return (
      <div className="container mx-auto py-12 px-4 uppercase tracking-widest text-center">
        <h1 className="text-2xl font-black text-destructive">DATABASE ERROR</h1>
        <p className="font-bold">PRISMA CLIENT IS NOT SYNCED. PLEASE RESTART THE SERVER.</p>
      </div>
    );
  }

  const forms = await prisma.form.findMany({
    where: {
      userId: session.user.id,
    },
    orderBy: {
      createdAt: "desc",
    },
    include: {
      _count: {
        select: { submissions: true },
      },
    },
  });

  return (
    <div className="container mx-auto py-12 px-4 uppercase tracking-widest">
      <div className="flex justify-between items-center mb-12 border-b-4 border-foreground pb-6">
        <h1 className="text-4xl font-black">Dashboard</h1>
        <form action={createForm}>
          <input type="hidden" name="title" value="NEW FORM" />
          <Button type="submit" size="lg" className="font-black border-4 h-14 px-8">
            <Plus className="mr-2 h-5 w-5 stroke-[3]" /> Create Form
          </Button>
        </form>
      </div>

      {forms.length === 0 ? (
        <div className="text-center py-24 border-4 border-dashed border-muted">
          <p className="text-xl font-bold text-muted-foreground mb-8">No forms created yet.</p>
          <form action={createForm}>
            <input type="hidden" name="title" value="NEW FORM" />
            <Button type="submit" variant="outline" className="border-4 h-14 px-12 font-black">
              Start Your First Form
            </Button>
          </form>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {forms.map((form) => (
            <Card key={form.id} className="border-4 border-foreground rounded-none shadow-none hover:translate-x-1 hover:-translate-y-1 transition-transform">
              <CardHeader className="border-b-4 border-foreground">
                <CardTitle className="text-2xl font-black truncate">{form.title}</CardTitle>
              </CardHeader>
              <CardContent className="pt-6 space-y-6">
                <div className="flex justify-between items-end">
                  <div>
                    <p className="text-xs font-bold text-muted-foreground mb-1">Submissions</p>
                    <p className="text-3xl font-black">{form._count.submissions}</p>
                  </div>
                  <div className="flex gap-2">
                    <Link href={`/dashboard/forms/${form.id}`}>
                      <Button size="icon" variant="outline" className="border-2 h-10 w-10">
                        <ExternalLink className="h-5 w-5" />
                      </Button>
                    </Link>
                    <form action={async () => {
                      "use server";
                      await deleteForm(form.id);
                    }}>
                      <Button size="icon" variant="destructive" className="border-2 h-10 w-10">
                        <Trash2 className="h-5 w-5" />
                      </Button>
                    </form>
                  </div>
                </div>
                <div className="pt-4 border-t-2 border-foreground/10">
                  <Link href={`/f/${form.id}`} target="_blank">
                    <Button className="w-full border-2 font-bold h-12" variant="outline">
                      View Public Link
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
