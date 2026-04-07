'use client';
import {
  Sidebar,
  SidebarHeader,
  SidebarContent,
  SidebarFooter,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarGroup,
  SidebarGroupLabel,
} from '@/components/ui/sidebar';
import {
  LayoutDashboard,
  Megaphone,
  FileText,
  Map,
  Trophy,
  Shield,
  Building,
  HeartPulse,
  Bus,
  Siren,
  Landmark,
  GraduationCap,
  Tractor,
  ShieldAlert,
  Briefcase,
  Settings,
  LifeBuoy,
  User,
  Loader2,
  LogOut,
  Users,
  Timer,
  Globe,
} from 'lucide-react';
import { Logo } from '@/components/icons';
import { User as FirebaseUser, signOut } from 'firebase/auth';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useDoc, useMemoFirebase, useFirestore, useAuth } from '@/firebase';
import { doc } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';

interface MainSidebarProps {
  user: FirebaseUser | null;
}

export const citizenMenu = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/report-issue', label: 'Report an Issue', icon: Megaphone },
  { href: '/dashboard/my-reports', label: 'My Reports', icon: FileText },
  { href: '/dashboard/map-view', label: 'Map View', icon: Map },
  { href: '/dashboard/leaderboard', label: 'Leaderboard', icon: Trophy },
];

export const adminMenu = [
  { href: '/dashboard/admin', label: 'Issue Tracking', icon: Shield },
  { href: '/dashboard/admin/users', label: 'User Directory', icon: Users },
  { href: '/dashboard/map-view', label: 'System Map', icon: Map },
  { href: '/dashboard/departments', label: 'Departments', icon: Building },
  { href: '/dashboard/admin/slas', label: 'SLA Configuration', icon: Timer },
  { href: '/dashboard/admin/public-services', label: 'Manage Services', icon: Globe },
];

export const servicesMenu = [
  { href: '/dashboard/public-services/health', label: 'Health Help', icon: HeartPulse },
  { href: '/dashboard/public-services/transport', label: 'Transport', icon: Bus },
  { href: '/dashboard/public-services/safety', label: 'Safety & Law', icon: Siren },
  { href: '/dashboard/public-services/infrastructure', label: 'Infrastructure', icon: Landmark },
  { href: '/dashboard/public-services/education', label: 'Education', icon: GraduationCap },
  { href: '/dashboard/public-services/agriculture', label: 'Agriculture', icon: Tractor },
  { href: '/dashboard/public-services/cybersecurity', label: 'Cybersecurity', icon: ShieldAlert },
  { href: '/dashboard/public-services/jobs', label: 'Jobs & Skills', icon: Briefcase },
];

export const footerMenu = [
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
  { href: '/dashboard/help', label: 'Help & Support', icon: LifeBuoy },
  { href: '/dashboard/profile', label: 'My Profile', icon: User },
];

export function MainSidebar({ user }: MainSidebarProps) {
  const pathname = usePathname();
  const firestore = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading } = useDoc(userDocRef);

  const isAdmin = userData?.role === 'admin';

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      router.push('/');
      toast({
        title: 'Signed Out',
        description: 'You have been successfully signed out.',
      });
    } catch (error) {
      console.error('Sign out error:', error);
      toast({
        variant: 'destructive',
        title: 'Error Signing Out',
        description: 'There was a problem signing you out. Please try again.',
      });
    }
  };

  return (
    <Sidebar>
      <SidebarHeader>
        <div className="flex items-center gap-2 p-2">
          <Logo className="w-10 h-10 text-primary" />
          <div className="text-lg font-bold truncate">CityZen Reporter</div>
        </div>
      </SidebarHeader>
      <SidebarContent className="p-0">
        {isLoading ? (
          <div className="flex justify-center p-4">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        ) : (
          <>
            {!isAdmin && (
              <SidebarGroup>
                <SidebarMenu>
                  {citizenMenu.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <Link href={item.href} className="w-full">
                        <SidebarMenuButton
                          isActive={pathname === item.href}
                          tooltip={item.label}
                        >
                          <item.icon />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            )}
            
            {isAdmin && (
              <SidebarGroup>
                <SidebarGroupLabel>Admin Control</SidebarGroupLabel>
                <SidebarMenu>
                  {adminMenu.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <Link href={item.href} className="w-full">
                        <SidebarMenuButton
                          isActive={pathname === item.href}
                          tooltip={item.label}
                        >
                          <item.icon />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            )}

            {!isAdmin && (
              <SidebarGroup>
                <SidebarGroupLabel>Public Services</SidebarGroupLabel>
                <SidebarMenu>
                   {servicesMenu.map((item) => (
                    <SidebarMenuItem key={item.href}>
                      <Link href={item.href} className="w-full">
                        <SidebarMenuButton
                          isActive={pathname.startsWith(item.href)}
                          tooltip={item.label}
                        >
                          <item.icon />
                          <span>{item.label}</span>
                        </SidebarMenuButton>
                      </Link>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroup>
            )}
          </>
        )}
      </SidebarContent>
      <SidebarFooter className="p-0">
        <SidebarMenu>
             {footerMenu.map((item) => (
              <SidebarMenuItem key={item.href}>
                <Link href={item.href} className="w-full">
                  <SidebarMenuButton
                    isActive={pathname === item.href}
                    tooltip={item.label}
                  >
                    <item.icon />
                    <span>{item.label}</span>
                  </SidebarMenuButton>
                </Link>
              </SidebarMenuItem>
            ))}
            <SidebarMenuItem>
              <SidebarMenuButton onClick={handleSignOut} tooltip="Log out">
                <LogOut />
                <span>Log out</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
