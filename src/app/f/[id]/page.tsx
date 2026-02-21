import { notFound } from "next/navigation";
import prisma from "@/lib/prisma";
import { InteractiveForm } from "@/components/interactive-form";

export default async function PublicFormPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const form = await prisma.form.findUnique({
    where: {
      id,
      active: true,
    },
    include: {
      fields: {
        orderBy: {
          order: "asc",
        },
      },
    },
  });

  if (!form) {
    notFound();
  }

  return (
    <div className="fixed inset-0 bg-background z-[100] flex flex-col items-center justify-center p-4 md:p-8 uppercase tracking-widest font-mono">
      <InteractiveForm form={form} />
    </div>
  );
}
