'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bus, Train, MapPin, Phone, Loader2, Building, Info, ShieldCheck, ExternalLink } from "lucide-react";
import { useFirebase, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection, query, where } from "firebase/firestore";
import { getLocalizedServices } from "@/lib/public-services-data";
import { Badge } from "@/components/ui/badge";
import { getStateLabel, getCityLabel } from "@/lib/locations";

export default function TransportPage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const dynamicServicesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'publicServices'), where('category', '==', 'transport'));
  }, [firestore]);

  const { data: dynamicServices, isLoading: isDynamicLoading } = useCollection(dynamicServicesQuery);

  const localizedTransport = userData 
    ? getLocalizedServices(userData.state, userData.city, "transport")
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
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Bus className="h-5 w-5 text-blue-500" />
                Transport & Transit Hubs
              </CardTitle>
              <CardDescription>
                Public transport terminals and information for <strong>{getCityLabel(userData?.state, userData?.city)}</strong>.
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
          <h3 className="text-lg font-semibold">Local Terminals</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {localizedTransport.length > 0 ? (
              localizedTransport.map((hub) => (
                <Card key={hub.name}>
                  <CardHeader className="flex flex-row items-start justify-between space-y-0">
                    <div className="space-y-1">
                      <CardTitle className="text-base">{hub.name}</CardTitle>
                      <Badge variant="outline" className="text-[10px]">{hub.type}</Badge>
                    </div>
                    {hub.type.includes('Train') || hub.type.includes('Station') ? (
                       <Train className="h-5 w-5 text-muted-foreground" />
                    ) : (
                       <Bus className="h-5 w-5 text-muted-foreground" />
                    )}
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <div className="flex items-start gap-2 text-sm">
                            <MapPin className="h-4 w-4 mt-0.5 shrink-0 text-muted-foreground" />
                            <span>{hub.address}</span>
                        </div>
                        <div className="flex items-center gap-2 text-sm">
                            <Phone className="h-4 w-4 shrink-0 text-muted-foreground" />
                            <span>{hub.phone}</span>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <Button variant="outline" size="sm" className="flex-1" asChild>
                          <a href="https://www.irctc.co.in/" target="_blank" rel="noopener noreferrer">
                            Schedule
                          </a>
                        </Button>
                        <Button size="sm" className="flex-1" asChild>
                          <a href="https://mparivahan.gov.in/" target="_blank" rel="noopener noreferrer">
                            Vehicle Portal
                          </a>
                        </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-full border-dashed">
                <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                  <Info className="h-12 w-12 text-muted-foreground opacity-20 mb-4" />
                  <p className="text-muted-foreground">No local terminal data available for {getCityLabel(userData?.state, userData?.city)}.</p>
                  <Button className="mt-4" variant="outline" asChild>
                    <a href="https://mparivahan.gov.in/" target="_blank" rel="noopener noreferrer">
                      Access mParivahan Portal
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
              <Card key={service.id} className="border-primary/20 bg-primary/5">
                <CardHeader className="p-4 flex flex-row items-center gap-3 space-y-0">
                  <div className="p-2 bg-primary/10 rounded-md">
                    <ShieldCheck className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{service.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className="text-xs text-muted-foreground mb-3">{service.description}</p>
                  <Button size="sm" className="w-full gap-2" asChild>
                    <a href={service.url} target="_blank" rel="noopener noreferrer">
                      Launch Portal <ExternalLink className="h-3 w-3" />
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}

            <Card>
              <CardContent className="pt-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded bg-blue-100 flex items-center justify-center text-blue-600">
                      <Bus className="h-4 w-4" />
                    </div>
                    <div className="text-sm font-medium">State Transit App</div>
                  </div>
                  <p className="text-xs text-muted-foreground">Download the official app for live bus tracking and ticket booking.</p>
                  <Button variant="secondary" size="sm" className="w-full">Get App</Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
