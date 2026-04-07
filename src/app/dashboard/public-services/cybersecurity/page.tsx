
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldAlert, MapPin, Phone, Loader2, Info, Lock, ExternalLink, ShieldCheck } from "lucide-react";
import { useFirebase, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection, query, where } from "firebase/firestore";
import { getLocalizedServices } from "@/lib/public-services-data";
import { Badge } from "@/components/ui/badge";

export default function CybersecurityPage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const dynamicServicesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'publicServices'), where('category', '==', 'cybersecurity'));
  }, [firestore]);

  const { data: dynamicServices, isLoading: isDynamicLoading } = useCollection(dynamicServicesQuery);

  const localizedCyber = userData 
    ? getLocalizedServices(userData.state, userData.city, "cybersecurity")
    : [];

  if (isUserLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-slate-950 text-slate-50">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-slate-50">
                <ShieldAlert className="h-5 w-5 text-red-500" />
                Cyber Crime & Digital Safety
              </CardTitle>
              <CardDescription className="text-slate-400">
                Localized cyber cells and reporting units for <strong>{userData?.city || 'Your Area'}</strong>.
              </CardDescription>
            </div>
            {userData && (
              <Badge variant="outline" className="capitalize text-slate-50 border-slate-700">
                {userData.city}, {userData.state}
              </Badge>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-lg font-semibold">Local Reporting Units</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {localizedCyber.length > 0 ? (
              localizedCyber.map((office) => (
                <Card key={office.name}>
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-base">{office.name}</CardTitle>
                      <Badge variant="secondary" className="text-[10px]">{office.type}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-start gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                        <span>{office.address}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <Phone className="h-4 w-4 shrink-0 text-primary" />
                        <span>{office.phone}</span>
                      </div>
                    </div>
                    <Button variant="destructive" size="sm" className="w-full" asChild>
                      <a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer">
                        Report Incident
                      </a>
                    </Button>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-full border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Info className="h-12 w-12 text-muted-foreground opacity-20 mb-4" />
                  <p className="text-muted-foreground font-medium">Official Portal Ready</p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-[250px] mb-4">
                    No specific local cell found for {userData?.city}. Please use the National Cyber Crime Reporting Portal.
                  </p>
                  <Button variant="destructive" asChild>
                    <a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer">
                      Access National Portal
                    </a>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-semibold">Official Portals</h3>
          <div className="space-y-4">
            {isDynamicLoading ? (
               <div className="flex justify-center p-4">
                 <Loader2 className="h-4 w-4 animate-spin" />
               </div>
            ) : dynamicServices?.map((service) => (
              <Card key={service.id} className="border-red-500/20 bg-red-500/5">
                <CardHeader className="p-4 flex flex-row items-center gap-3 space-y-0">
                  <div className="p-2 bg-red-500/10 rounded-md">
                    <ShieldCheck className="h-5 w-5 text-red-500" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{service.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className="text-xs text-muted-foreground mb-3">{service.description}</p>
                  <Button variant="destructive" size="sm" className="w-full gap-2" asChild>
                    <a href={service.url} target="_blank" rel="noopener noreferrer">
                      Report via Portal <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}

            <Card>
              <CardContent className="pt-6 text-center">
                <div className="p-3 bg-muted rounded-lg mb-4">
                  <p className="text-2xl font-bold">1930</p>
                  <p className="text-[10px] uppercase text-muted-foreground font-bold tracking-widest">National Helpline</p>
                </div>
                <p className="text-xs text-muted-foreground mb-4">
                  Call 1930 for immediate assistance with financial cyber fraud.
                </p>
                <Button variant="outline" className="w-full" asChild>
                  <a href="https://cybercrime.gov.in/" target="_blank" rel="noopener noreferrer">
                    Visit Official Site
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
