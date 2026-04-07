
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HeartPulse, Bed, CalendarPlus, MapPin, Phone, Building, Loader2, Info, ExternalLink, ShieldCheck } from "lucide-react";
import { useFirebase, useDoc, useMemoFirebase, useCollection } from "@/firebase";
import { doc, collection, query, where } from "firebase/firestore";
import { getLocalizedServices } from "@/lib/public-services-data";
import { Badge } from "@/components/ui/badge";
import { getStateLabel, getCityLabel } from "@/lib/locations";

const healthFeatures = [
  {
    title: "Ayushman Bharat Digital Mission",
    description: "Access your digital health records and unified health interface.",
    icon: HeartPulse,
    url: "https://abdm.gov.in/"
  },
  {
    title: "E-Sanjeevani Telemedicine",
    description: "Consult with doctors online for free through the national portal.",
    icon: CalendarPlus,
    url: "https://esanjeevani.in/"
  },
];

export default function HealthPage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const dynamicServicesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'publicServices'), where('category', '==', 'health'));
  }, [firestore]);

  const { data: dynamicServices, isLoading: isDynamicLoading } = useCollection(dynamicServicesQuery);

  const localizedHospitals = userData 
    ? getLocalizedServices(userData.state, userData.city, "health")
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
                <HeartPulse className="h-5 w-5 text-red-500" />
                Health Services & Hospitals
              </CardTitle>
              <CardDescription>
                Local healthcare infrastructure for <strong>{getCityLabel(userData?.state, userData?.city)}</strong>.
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
            <Building className="h-5 w-5" />
            Government Medical Centres
          </h3>
          {localizedHospitals.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {localizedHospitals.map((hospital) => (
                <Card key={hospital.name} className="overflow-hidden">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base">{hospital.name}</CardTitle>
                    <Badge variant="secondary" className="w-fit text-[10px]">{hospital.type}</Badge>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                      <span>{hospital.address}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-medium">
                      <Phone className="h-4 w-4 shrink-0 text-primary" />
                      <span>{hospital.phone}</span>
                    </div>
                    <div className="pt-2">
                      <Button variant="outline" size="sm" className="w-full" asChild>
                        <a href="https://www.mohfw.gov.in/" target="_blank" rel="noopener noreferrer">
                          Official Website
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Info className="h-12 w-12 text-muted-foreground opacity-20 mb-4" />
                <p className="text-muted-foreground font-medium">Limited Data for this Location</p>
                <p className="text-xs text-muted-foreground mt-1 max-w-[250px]">
                  We are currently integrating more local hospitals for {getCityLabel(userData?.state, userData?.city)}. Please use the Ministry of Health portal.
                </p>
                <Button variant="outline" className="mt-4" asChild>
                  <a href="https://www.mohfw.gov.in/" target="_blank" rel="noopener noreferrer">
                    Visit Ministry Portal
                  </a>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-6">
          <h3 className="text-lg font-semibold flex items-center gap-2">
             Official Digital Portals
          </h3>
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

            {healthFeatures.map((feature) => (
              <Card key={feature.title}>
                <CardHeader className="p-4 flex flex-row items-center gap-3 space-y-0">
                  <div className="p-2 bg-primary/10 rounded-md">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-sm">{feature.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="px-4 pb-4">
                  <p className="text-xs text-muted-foreground mb-3">{feature.description}</p>
                  <Button size="sm" className="w-full" asChild>
                    <a href={feature.url} target="_blank" rel="noopener noreferrer">
                      Launch Service
                    </a>
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
