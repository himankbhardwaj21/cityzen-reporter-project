'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Siren, Shield, Phone, MapPin, Loader2, AlertTriangle, Building, ShieldCheck, ExternalLink, Info } from "lucide-react";
import { useFirebase, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection, query, where } from "firebase/firestore";
import { getLocalizedServices } from "@/lib/public-services-data";
import { Badge } from "@/components/ui/badge";
import { getStateLabel, getCityLabel } from "@/lib/locations";

export default function SafetyPage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const dynamicServicesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'publicServices'), where('category', '==', 'safety'));
  }, [firestore]);

  const { data: dynamicServices, isLoading: isDynamicLoading } = useCollection(dynamicServicesQuery);

  const localizedSafety = userData 
    ? getLocalizedServices(userData.state, userData.city, "safety")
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
      <Card className="bg-destructive/5 border-destructive/20">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2 text-destructive">
                <Siren className="h-6 w-6" />
                Safety & Law Enforcement
              </CardTitle>
              <CardDescription>
                Emergency services and police stations in <strong>{getCityLabel(userData?.state, userData?.city)}</strong>.
              </CardDescription>
            </div>
            {userData && (
              <Badge variant="outline">
                {getCityLabel(userData.state, userData.city)}, {getStateLabel(userData.state)}
              </Badge>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <h3 className="text-lg font-semibold flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Local Reporting Units
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {localizedSafety.length > 0 ? (
                localizedSafety.map((office) => (
                    <Card key={office.name}>
                        <CardHeader className="pb-2">
                            <div className="flex justify-between items-start">
                                <CardTitle className="text-base">{office.name}</CardTitle>
                                <Badge>{office.type}</Badge>
                            </div>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex items-start gap-2 text-sm text-muted-foreground">
                                <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                                <span>{office.address}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm font-bold text-destructive">
                                <Phone className="h-4 w-4 shrink-0" />
                                <span>{office.phone}</span>
                            </div>
                        </CardContent>
                    </Card>
                ))
            ) : (
                <Card className="border-dashed col-span-full">
                    <CardContent className="py-12 text-center text-muted-foreground flex flex-col items-center">
                        <Info className="h-8 w-8 opacity-20 mb-2" />
                        <p>No specific local safety data for {getCityLabel(userData?.state, userData?.city)}.</p>
                        <Button variant="outline" className="mt-4" asChild>
                          <a href="https://112.gov.in/" target="_blank" rel="noopener noreferrer">
                            Visit National Safety Portal
                          </a>
                        </Button>
                    </CardContent>
                </Card>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-semibold">Emergency Portals</h3>
          <div className="space-y-4">
            {isDynamicLoading ? (
               <div className="flex justify-center p-4">
                 <Loader2 className="h-4 w-4 animate-spin" />
               </div>
            ) : dynamicServices?.map((service) => (
              <Card key={service.id} className="border-destructive/20 bg-destructive/5">
                <CardHeader className="p-4 flex flex-row items-center gap-3 space-y-0">
                  <div className="p-2 bg-destructive/10 rounded-md">
                    <ShieldCheck className="h-5 w-5 text-destructive" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{service.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className="text-xs text-muted-foreground mb-3">{service.description}</p>
                  <Button variant="destructive" size="sm" className="w-full gap-2" asChild>
                    <a href={service.url} target="_blank" rel="noopener noreferrer">
                      Access Portal <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}

            <Card>
                <CardContent className="pt-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-muted rounded-lg text-center">
                            <p className="text-xs text-muted-foreground mb-1">Police</p>
                            <p className="text-xl font-bold">112 / 100</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg text-center">
                            <p className="text-xs text-muted-foreground mb-1">Fire</p>
                            <p className="text-xl font-bold">101</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg text-center">
                            <p className="text-xs text-muted-foreground mb-1">Ambulance</p>
                            <p className="text-xl font-bold">102 / 108</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg text-center">
                            <p className="text-xs text-muted-foreground mb-1">Women</p>
                            <p className="text-xl font-bold">1091</p>
                        </div>
                    </div>
                    <Button className="w-full" variant="destructive" asChild>
                        <a href="https://112.gov.in/" target="_blank" rel="noopener noreferrer">
                          SOS - ALERT AUTHORITIES (112.gov.in)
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
