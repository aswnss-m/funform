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

const loginSchema = z.object({
  email: z.string("Invalid email address").refine((val) => /\S+@\S+\.\S+/.test(val), "Invalid email address"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export default function LoginPage() {
  const [ loading, setLoading ] = useState(false);
  const router = useRouter();

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setLoading(true);
    const { error } = await authClient.signIn.email({
      email: values.email,
      password: values.password,
    });

    if (error) {
      console.error(error);
      // Handle error
    } else {
      router.push("/");
    }
    setLoading(false);
  }

  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center p-4 uppercase tracking-widest">
      <Card className="w-full max-w-md border-8 border-foreground shadow-none rounded-none">
        <CardHeader className="space-y-2 border-b-8 border-foreground pb-8 mb-8">
          <CardTitle className="text-4xl font-black tracking-tighter">LOGIN</CardTitle>
          <CardDescription className="text-xs font-bold">
            ENTER YOUR EMAIL AND PASSWORD TO LOGIN TO YOUR ACCOUNT
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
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
                    <div className="flex items-center justify-between">
                      <FormLabel className="font-black">PASSWORD</FormLabel>
                    </div>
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
                {loading ? "LOGGING IN..." : "LOGIN"}
              </Button>
            </form>
          </Form>
        </CardContent>
        <CardFooter className="flex flex-wrap justify-center gap-1 text-xs font-bold border-t-8 border-foreground mt-8 pt-8">
          DON&apos;T HAVE AN ACCOUNT?{" "}
          <Link
            href="/register"
            className="font-black underline underline-offset-4 decoration-2 hover:bg-foreground hover:text-background px-1"
          >
            REGISTER
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
