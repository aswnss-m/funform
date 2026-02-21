"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { generateFieldQuestions } from "@/lib/questions";

export async function createForm(formData: FormData) {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	if (!session) {
		throw new Error("Unauthorized");
	}

	const title = formData.get("title") as string;
	const description = formData.get("description") as string;

	const form = await prisma.form.create({
		data: {
			title,
			description,
			userId: session.user.id,
			fields: {
				create: [
					{
						label: "Full Name",
						type: "text",
						order: 0,
					},
					{
						label: "Email Address",
						type: "email",
						order: 1,
					},
				],
			},
		},
		include: { fields: true },
	});

	// Generate 3 question variations for each default field in parallel
	await Promise.all(
		form.fields.map(async (field) => {
			const questions = await generateFieldQuestions(field.label, title);
			await prisma.field.update({
				where: { id: field.id },
				data: { questions },
			});
		}),
	);

	revalidatePath("/dashboard");
	redirect(`/dashboard/forms/${form.id}`);
}
	
export async function updateForm(id: string, title: string, description: string) {
	  const session = await auth.api.getSession({
	    headers: await headers(),
	  });
	
	  if (!session) {
	    throw new Error("Unauthorized");
	  }
	
	  await prisma.form.update({
	    where: {
	      id,
	      userId: session.user.id,
	    },
	    data: {
	      title,
	      description,
	    },
	  });
	
	  revalidatePath(`/dashboard/forms/${id}`);
	}
	
	export async function deleteForm(id: string) {
	
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	if (!session) {
		throw new Error("Unauthorized");
	}

	await prisma.form.delete({
		where: {
			id,
			userId: session.user.id,
		},
	});

	revalidatePath("/dashboard");
}

export async function addFormField(
	formId: string,
	label: string,
	type: string,
) {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	if (!session) {
		throw new Error("Unauthorized");
	}

	const lastField = await prisma.field.findFirst({
		where: { formId },
		orderBy: { order: "desc" },
	});

	const nextOrder = lastField ? lastField.order + 1 : 0;

	const form = await prisma.form.findUnique({
		where: { id: formId },
		select: { title: true },
	});

	const questions = form
		? await generateFieldQuestions(label, form.title)
		: [label];

	await prisma.field.create({
		data: {
			formId,
			label,
			type,
			order: nextOrder,
			questions,
		},
	});

	revalidatePath(`/dashboard/forms/${formId}`);
}

export async function deleteFormField(fieldId: string, formId: string) {
	const session = await auth.api.getSession({
		headers: await headers(),
	});

	if (!session) {
		throw new Error("Unauthorized");
	}

	await prisma.field.delete({
		where: {
			id: fieldId,
			form: {
				userId: session.user.id,
			},
		},
	});

	revalidatePath(`/dashboard/forms/${formId}`);
}

export async function submitForm(
	formId: string,
	answers: Record<string, string>,
) {
	await prisma.submission.create({
		data: {
			formId,
			answers: {
				create: Object.entries(answers).map(([fieldId, value]) => ({
					fieldId,
					value,
				})),
			},
		},
	});

	return { success: true };
}
