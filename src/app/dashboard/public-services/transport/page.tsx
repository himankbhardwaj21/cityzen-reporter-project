
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bus, Train, MapPin, Phone, Loader2, Building, Info } from "lucide-react";
import { useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { getLocalizedServices } from "@/lib/public-services-data";
import { Badge } from "@/components/ui/badge";

export default function TransportPage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading } = useDoc(userDocRef);

  const localizedTransport = userData 
    ? getLocalizedServices(userData.state, userData.city, "transport")
    : [];

  if (isLoading) {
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
          <CardTitle className="flex items-center gap-2">
            <Bus className="h-5 w-5 text-blue-500" />
            Transport & Transit Hubs
          </CardTitle>
          <CardDescription>
            Public transport terminals and information for <strong>{userData?.city || 'Your Area'}</strong>.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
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
              <p className="text-muted-foreground">No specific transport data found for your city.</p>
              <Button className="mt-4" asChild>
                <a href="https://mparivahan.gov.in/" target="_blank" rel="noopener noreferrer">
                  Access mParivahan Portal
                </a>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
