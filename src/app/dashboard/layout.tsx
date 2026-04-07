
'use client';
import { type ReactNode, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { MainSidebar, citizenMenu, adminMenu, servicesMenu, footerMenu } from '@/components/main-sidebar';
import { UserNav } from '@/components/user-nav';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useUser, useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { Logo } from '@/components/icons';
import { ThemeToggle } from '@/components/theme-toggle';
import { doc } from 'firebase/firestore';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, isUserLoading } = useUser();
  const { firestore } = useFirebase();
  const router = useRouter();
  const pathname = usePathname();

  // Fetch user profile to check role
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading: isProfileLoading } = useDoc(userDocRef);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/');
    }
  }, [user, isUserLoading, router]);

  const allMenuItems = [...citizenMenu, ...adminMenu, ...servicesMenu, ...footerMenu];
  const currentPage = allMenuItems.find((item) => item.href === pathname);
  const pageTitle = currentPage ? currentPage.label : 'Dashboard';

  if (isUserLoading || isProfileLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const isAdmin = userData?.role === 'admin';
  
  return (
    <SidebarProvider>
      <MainSidebar user={user} />
      <div className="md:peer-data-[state=collapsed]:peer-data-[variant=inset]:ml-20 transition-all duration-200">
        <SidebarInset>
            <header className="flex h-auto min-h-14 flex-wrap items-center justify-between gap-4 border-b bg-background px-4 py-2 sm:px-6 sm:flex-nowrap sticky top-0 z-30">
                <div className='flex items-center gap-4'>
                    <SidebarTrigger className="md:hidden" />
                    <div className="flex items-center gap-2">
                        <Logo className="h-6 w-6 text-primary" />
                        <h1 className="font-semibold text-lg whitespace-nowrap">{pageTitle}</h1>
                    </div>
                </div>
                <div className="flex items-center gap-2 ml-auto">
                    {!isAdmin && (
                      <Button asChild size="sm" className="gap-2 hidden sm:flex">
                          <Link href="/dashboard/report-issue">
                              <PlusCircle className="h-4 w-4" />
                              Report New Issue
                          </Link>
                      </Button>
                    )}
                    <ThemeToggle />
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
