
'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GraduationCap, MapPin, Phone, Loader2, Info, School } from "lucide-react";
import { useFirebase, useDoc, useMemoFirebase } from "@/firebase";
import { doc } from "firebase/firestore";
import { getLocalizedServices } from "@/lib/public-services-data";
import { Badge } from "@/components/ui/badge";

export default function EducationPage() {
  const { firestore, user } = useFirebase();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);

  const { data: userData, isLoading } = useDoc(userDocRef);

  const localizedEducation = userData 
    ? getLocalizedServices(userData.state, userData.city, "education")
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
          <div className="flex items-center justify-between">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-blue-600" />
                Education & Research Hubs
              </CardTitle>
              <CardDescription>
                Public universities and government schools for <strong>{userData?.city || 'Your Area'}</strong>.
              </CardDescription>
            </div>
            {userData && (
              <Badge variant="outline" className="capitalize">
                {userData.city}, {userData.state}
              </Badge>
            )}
          </div>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {localizedEducation.length > 0 ? (
          localizedEducation.map((inst) => (
            <Card key={inst.name}>
              <CardHeader className="pb-3">
                <div className="flex justify-between items-start">
                  <CardTitle className="text-base">{inst.name}</CardTitle>
                  <Badge variant="secondary" className="text-[10px]">{inst.type}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-start gap-2 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                    <span>{inst.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <Phone className="h-4 w-4 shrink-0 text-primary" />
                    <span>{inst.phone}</span>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="w-full" asChild>
                  <a href="https://www.education.gov.in/" target="_blank" rel="noopener noreferrer">
                    Ministry Info
                  </a>
                </Button>
              </CardContent>
            </Card>
          ))
        ) : (
          <Card className="col-span-full border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <Info className="h-12 w-12 text-muted-foreground opacity-20 mb-4" />
              <p className="text-muted-foreground font-medium">Department of Education</p>
              <p className="text-xs text-muted-foreground mt-1 max-w-[250px] mb-4">
                We are currently integrating more localized education services for {userData?.city}.
              </p>
              <Button asChild>
                <a href="https://www.education.gov.in/" target="_blank" rel="noopener noreferrer">
                  Visit Ministry Website
                </a>
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
