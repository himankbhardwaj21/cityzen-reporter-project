'use client';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Map as MapIcon, LocateFixed, AlertCircle, Loader2 } from "lucide-react";
import { Map, Marker } from "pigeon-maps";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirebase, useMemoFirebase, useDoc } from "@/firebase";
import { collection, query, doc } from "firebase/firestore";
import { cityCoordinates, getStateLabel, getCityLabel } from "@/lib/locations";

export default function MapViewPage() {
  const { firestore, user } = useFirebase();
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  
  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const issuesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    // REBUILT: Query root collection instead of collectionGroup
    return query(collection(firestore, 'issueReports'));
  }, [firestore]);

  const { data: issues, isLoading: isIssuesLoading } = useCollection(issuesQuery);

  const handleLocationClick = () => {
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLocation({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          toast({ variant: "destructive", title: "Error", description: error.message });
        }
      );
    }
  };

  const getMapCenter = (): [number, number] => {
    if (location) return [location.latitude, location.longitude];
    if (userData?.city && cityCoordinates[userData.city]) {
        return cityCoordinates[userData.city];
    }
    return [29.9457, 78.1642];
  };

  if (isUserLoading) return <div className="flex justify-center p-12"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><MapIcon className="h-5 w-5" />City Map</CardTitle>
          <CardDescription>Localized view for {getCityLabel(userData?.state, userData?.city)}.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-[60vh] w-full rounded-md overflow-hidden border bg-muted/20 relative">
            <Map center={getMapCenter()} zoom={13}>
              {location && <Marker width={40} anchor={[location.latitude, location.longitude]} color="hsl(var(--primary))" />}
              {issues?.map((issue: any) => {
                  if (issue.latitude && issue.longitude) {
                      return (
                        <Marker 
                            key={issue.id}
                            width={30}
                            anchor={[issue.latitude, issue.longitude]}
                            color={issue.priority === 'High' ? 'hsl(var(--destructive))' : 'hsl(var(--accent))'}
                        />
                      );
                  }
                  return null;
              })}
            </Map>
          </div>
          <div className="mt-4">
              <Button onClick={handleLocationClick} variant="outline"><LocateFixed className="mr-2 h-4 w-4" />Find Me</Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
