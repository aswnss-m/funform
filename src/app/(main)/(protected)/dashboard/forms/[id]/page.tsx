import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { FormBuilder } from "@/components/form-builder";

export default async function FormBuilderPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/login");
  }

  const form = await prisma.form.findUnique({
    where: {
      id,
      userId: session.user.id,
    },
    include: {
      fields: {
        orderBy: {
          order: "asc",
        },
      },
      submissions: {
        orderBy: {
          createdAt: "desc",
        },
        include: {
          answers: {
            include: {
              field: true,
            },
          },
        },
      },
    },
  });

  if (!form) {
    notFound();
  }

  return (
    <div className="container mx-auto py-12 px-4 uppercase tracking-widest">
      <FormBuilder form={form} />
    </div>
  );
}
