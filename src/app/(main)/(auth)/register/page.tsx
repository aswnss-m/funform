"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { authClient } from "@/lib/auth-client";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof registerSchema>) {
    setLoading(true);
    const { data, error } = await authClient.signUp.email({
      email: values.email,
      password: values.password,
      name: values.name,
    });

    if (error) {
      console.error(error);
      // Handle error (e.g., show toast)
    } else {
      router.push("/");
    }
    setLoading(false);
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center p-4 uppercase tracking-widest">
      <Card className="w-full max-w-md border-8 border-foreground shadow-none rounded-none">
        <CardHeader className="space-y-2 border-b-8 border-foreground pb-8 mb-8">
          <CardTitle className="text-4xl font-black tracking-tighter">
            REGISTER
          </CardTitle>
          <CardDescription className="text-xs font-bold">
            ENTER YOUR DETAILS TO CREATE YOUR ACCOUNT
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black">NAME</FormLabel>
                    <FormControl>
                      <Input placeholder="JOHN DOE" {...field} />
                    </FormControl>
                    <FormMessage className="font-bold text-destructive" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black">EMAIL</FormLabel>
                    <FormControl>
                      <Input placeholder="NAME@EXAMPLE.COM" {...field} />
                    </FormControl>
                    <FormMessage className="font-bold text-destructive" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-black">PASSWORD</FormLabel>
                    <FormControl>
                      <Input
                        type="password"
                        placeholder="••••••••"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage className="font-bold text-destructive" />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full h-16 text-xl font-black border-4" disabled={loading}>
                {loading ? "CREATING..." : "REGISTER"}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-wrap justify-center gap-1 text-xs font-bold border-t-8 border-foreground mt-8 pt-8">
          ALREADY HAVE AN ACCOUNT?{" "}
          <Link
            href="/login"
            className="font-black underline underline-offset-4 decoration-2 hover:bg-foreground hover:text-background px-1"
          >
            LOGIN
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
