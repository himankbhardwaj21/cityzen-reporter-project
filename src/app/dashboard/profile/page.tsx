
'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { User, Mail, MapPin, Calendar, Award, Shield } from 'lucide-react';
import { useFirebase, useDoc, useMemoFirebase } from '@/firebase';
import { doc } from 'firebase/firestore';
import { Loader2 } from 'lucide-react';
import { getStateLabel, getCityLabel } from '@/lib/locations';
import { cn } from '@/lib/utils';

export default function ProfilePage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading } = useDoc(userDocRef);

  const getInitials = (name: string | null) => {
    if (!name) return 'U';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  const isAdmin = userData?.role === 'admin';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader className="relative pb-0">
          <div className="h-32 w-full bg-gradient-to-r from-primary/20 to-accent/20 rounded-t-lg absolute top-0 left-0" />
          <div className="relative pt-16 flex flex-col items-center sm:flex-row sm:items-end gap-4 px-6">
            <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
              <AvatarImage src={userData?.profileImageUrl} />
              <AvatarFallback className="text-2xl">{getInitials(userData?.displayName)}</AvatarFallback>
            </Avatar>
            <div className="flex-1 pb-2 text-center sm:text-left">
              <h2 className="text-2xl font-bold">{userData?.displayName}</h2>
              <p className="text-muted-foreground">{userData?.email}</p>
            </div>
            <div className="pb-2">
              <Badge variant={userData?.role === 'admin' ? 'destructive' : 'default'} className="uppercase">
                {userData?.role === 'admin' && <Shield className="mr-1 h-3 w-3" />}
                {userData?.role || 'Citizen'}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-8">
          <div className={cn("grid grid-cols-1 gap-8", !isAdmin && "md:grid-cols-2")}>
            <div className="space-y-4">
              <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                <User className="h-4 w-4" /> Personal Details
              </h3>
              <div className="space-y-3">
                <div className="flex items-center gap-3 text-sm">
                  <Mail className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Email:</span> {userData?.email}
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Location:</span> {getCityLabel(userData?.state, userData?.city)}, {getStateLabel(userData?.state)}
                </div>
                <div className="flex items-center gap-3 text-sm">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">Joined:</span> {userData?.createdAt ? new Date(userData.createdAt).toLocaleDateString() : 'N/A'}
                </div>
              </div>
            </div>

            {!isAdmin && (
              <div className="space-y-4">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Award className="h-4 w-4" /> Platform Achievements
                </h3>
                <div className="p-4 bg-muted rounded-lg border border-border/50">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Reward Points</span>
                    <span className="text-xl font-bold text-primary">{userData?.rewardPoints || 0}</span>
                  </div>
                  <div className="w-full bg-background rounded-full h-2 mb-2">
                    <div 
                      className="bg-primary h-2 rounded-full transition-all" 
                      style={{ width: `${Math.min(((userData?.rewardPoints || 0) / 1000) * 100, 100)}%` }} 
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground text-right">
                    {userData?.rewardPoints || 0} / 1000 pts to next rank
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="bg-background">Bronze Reporter</Badge>
                  {(userData?.rewardPoints || 0) > 100 && <Badge variant="outline" className="bg-background">Community Helper</Badge>}
                  {(userData?.rewardPoints || 0) > 500 && <Badge variant="outline" className="bg-background">Civic Hero</Badge>}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
