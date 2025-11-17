'use client';
import { useEffect, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { MainSidebar } from '@/components/main-sidebar';
import { UserNav } from '@/components/user-nav';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  if (isUserLoading || !user) {
    return <DashboardSkeleton />;
  }

  return (
    <SidebarProvider>
      <MainSidebar user={user} />
      <div className="md:peer-data-[state=collapsed]:peer-data-[variant=inset]:ml-20 transition-all duration-200">
        <SidebarInset>
            <header className="flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6 sticky top-0 z-30">
                <SidebarTrigger className="md:hidden" />
                <div className="flex-1">
                    <h1 className="font-semibold text-lg">Dashboard</h1>
                </div>
                <div className="flex items-center gap-4">
                    <Button asChild size="sm" className="gap-2 hidden sm:flex">
                        <Link href="/dashboard/report-issue">
                            <PlusCircle className="h-4 w-4" />
                            Report New Issue
                        </Link>
                    </Button>
                    <UserNav user={user} />
                </div>
            </header>
            <main className="flex-1 overflow-auto p-4 sm:p-6">
                {children}
            </main>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}

function DashboardSkeleton() {
    return (
        <div className="flex min-h-screen">
            <div className="hidden md:block border-r w-64 p-4">
                <div className="flex items-center gap-2 mb-6">
                    <Skeleton className="h-8 w-8" />
                    <Skeleton className="h-6 w-32" />
                </div>
                <div className="space-y-4">
                    {[...Array(5)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
                    <div className="pt-4">
                        <Skeleton className="h-4 w-20 mb-4" />
                        {[...Array(3)].map((_, i) => <Skeleton key={i} className="h-8 w-full" />)}
                    </div>
                </div>
            </div>
            <div className="flex-1">
                <header className="flex h-14 items-center gap-4 border-b bg-background px-4 sm:px-6">
                    <Skeleton className="h-8 w-8 md:hidden" />
                    <Skeleton className="h-6 w-32" />
                    <div className="flex items-center gap-4 ml-auto">
                        <Skeleton className="h-9 w-36 hidden sm:block" />
                        <Skeleton className="h-10 w-10 rounded-full" />
                    </div>
                </header>
                <main className="p-4 sm:p-6 space-y-6">
                    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                        <Skeleton className="h-28 w-full rounded-lg" />
                        <Skeleton className="h-28 w-full rounded-lg" />
                        <Skeleton className="h-28 w-full rounded-lg" />
                    </div>
                    <Skeleton className="h-96 w-full rounded-lg" />
                </main>
            </div>
        </div>
    );
}
