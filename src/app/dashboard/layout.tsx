'use client';
import { type ReactNode, useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { SidebarProvider, SidebarInset, SidebarTrigger } from '@/components/ui/sidebar';
import { MainSidebar, citizenMenu, adminMenu, servicesMenu, footerMenu } from '@/components/main-sidebar';
import { UserNav } from '@/components/user-nav';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { PlusCircle, Loader2 } from 'lucide-react';
import { useUser } from '@/firebase';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { states, cities } from '@/lib/locations';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const pathname = usePathname();
  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);
  const [availableCities, setAvailableCities] = useState<{ value: string; label: string; }[]>([]);

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);
  
  useEffect(() => {
    if (selectedState) {
      setAvailableCities(cities[selectedState] || []);
      setSelectedCity(null);
    } else {
      setAvailableCities([]);
      setSelectedCity(null);
    }
  }, [selectedState]);


  const allMenuItems = [...citizenMenu, ...adminMenu, ...servicesMenu, ...footerMenu];
  const currentPage = allMenuItems.find((item) => item.href === pathname);
  const pageTitle = currentPage ? currentPage.label : 'Dashboard';

  if (isUserLoading || !user) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  
  return (
    <SidebarProvider>
      <MainSidebar user={user} />
      <div className="md:peer-data-[state=collapsed]:peer-data-[variant=inset]:ml-20 transition-all duration-200">
        <SidebarInset>
            <header className="flex h-auto min-h-14 flex-wrap items-center justify-between gap-4 border-b bg-background px-4 py-2 sm:px-6 sm:flex-nowrap sticky top-0 z-30">
                <div className='flex items-center gap-4'>
                    <SidebarTrigger className="md:hidden" />
                    <h1 className="font-semibold text-lg whitespace-nowrap">{pageTitle}</h1>
                </div>
                <div className="flex w-full sm:w-auto items-center gap-2 justify-end">
                    <Select onValueChange={setSelectedState}>
                      <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Select State" />
                      </SelectTrigger>
                      <SelectContent>
                        {states.map(state => (
                          <SelectItem key={state.value} value={state.value}>{state.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Select value={selectedCity ?? undefined} onValueChange={setSelectedCity} disabled={!selectedState}>
                      <SelectTrigger className="w-full sm:w-[180px]">
                        <SelectValue placeholder="Select City" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableCities.map(city => (
                          <SelectItem key={city.value} value={city.value}>{city.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
