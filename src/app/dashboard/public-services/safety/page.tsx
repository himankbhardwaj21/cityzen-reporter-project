
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Siren, Shield, Phone, MapPin, Loader2, AlertTriangle, Building } from "lucide-react";
import { useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { getLocalizedServices } from "@/lib/public-services-data";
import { Badge } from "@/components/ui/badge";

export default function SafetyPage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading } = useDoc(userDocRef);

  const localizedSafety = userData 
    ? getLocalizedServices(userData.state, userData.city, "safety")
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
      <Card className="bg-destructive/5 border-destructive/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Siren className="h-6 w-6" />
            Safety & Law Enforcement
          </CardTitle>
          <CardDescription>
            Emergency services and police stations in <strong>{userData?.city || 'Your Area'}</strong>.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Police & Fire Stations
            </h3>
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
                <Card className="border-dashed">
                    <CardContent className="py-12 text-center text-muted-foreground flex flex-col items-center">
                        <Info className="h-8 w-8 opacity-20 mb-2" />
                        <p>No specific local safety data for this location.</p>
                        <Button variant="outline" className="mt-4" asChild>
                          <a href="https://112.gov.in/" target="_blank" rel="noopener noreferrer">
                            Visit National Safety Portal
                          </a>
                        </Button>
                    </CardContent>
                </Card>
            )}
        </div>

        <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
                <AlertTriangle className="h-5 w-5 text-amber-500" />
                Emergency Protocols
            </h3>
            <Card>
                <CardContent className="pt-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 bg-muted rounded-lg text-center">
                            <p className="text-xs text-muted-foreground mb-1">Police Emergency</p>
                            <p className="text-xl font-bold">112 / 100</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg text-center">
                            <p className="text-xs text-muted-foreground mb-1">Fire Brigade</p>
                            <p className="text-xl font-bold">101</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg text-center">
                            <p className="text-xs text-muted-foreground mb-1">Ambulance</p>
                            <p className="text-xl font-bold">102 / 108</p>
                        </div>
                        <div className="p-4 bg-muted rounded-lg text-center">
                            <p className="text-xs text-muted-foreground mb-1">Women Helpline</p>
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
  );
}
