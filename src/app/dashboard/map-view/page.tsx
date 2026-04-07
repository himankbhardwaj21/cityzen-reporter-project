
'use client';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Map as MapIcon, LocateFixed, AlertCircle, Loader2 } from "lucide-react";
import { Map, Marker } from "pigeon-maps";
import { useToast } from "@/hooks/use-toast";
import { useCollection, useFirebase, useMemoFirebase, useDoc } from "@/firebase";
import { collectionGroup, query, doc } from "firebase/firestore";
import { cityCoordinates, getStateLabel, getCityLabel } from "@/lib/locations";

export default function MapViewPage() {
  const { firestore, user } = useFirebase();
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  // Fetch user profile to get their city
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  
  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  // Fetch all issue reports to show hotspots
  const issuesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collectionGroup(firestore, 'issueReports'));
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
          toast({
            title: "Location Accessed",
            description: "Your live location is now being displayed on the map.",
          });
        },
        (error) => {
          setError(`Error accessing location: ${error.message}`);
          toast({
            variant: "destructive",
            title: "Location Access Denied",
            description: "Please enable location services in your browser.",
          });
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
    }
  };

  // Default to Haridwar or User's City Center
  const getMapCenter = (): [number, number] => {
    if (location) return [location.latitude, location.longitude];
    if (userData?.city && cityCoordinates[userData.city]) {
        return cityCoordinates[userData.city];
    }
    return [29.9457, 78.1642]; // Default Haridwar
  };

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
          <CardTitle className="flex items-center gap-2">
            <MapIcon className="h-5 w-5" />
            Localized Issue Map
          </CardTitle>
          <CardDescription>
            Showing issues reported in <strong>{getCityLabel(userData?.state, userData?.city)}, {getStateLabel(userData?.state)}</strong>.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {error && (
              <Alert variant="destructive" className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>Error</AlertTitle>
                  <AlertDescription>{error}</AlertDescription>
              </Alert>
          )}
          
          <div className="h-[60vh] w-full rounded-md overflow-hidden border bg-muted/20 relative">
            {isIssuesLoading && (
                <div className="absolute inset-0 z-10 bg-background/50 flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            )}
            <Map
              center={getMapCenter()}
              zoom={location ? 15 : 13}
              defaultZoom={13}
            >
              {location && (
                <Marker 
                  width={40}
                  anchor={[location.latitude, location.longitude]} 
                  color="hsl(var(--primary))" 
                />
              )}
              
              {/* Hotspot Markers (Simplified for MVP) */}
              {issues?.map((issue) => {
                  // If issue has coordinates, show it. Otherwise, we cluster loosely (mocked coordinates for now if missing)
                  // For a real app, you'd use a density heatmap layer or real coords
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

          <div className="mt-4 flex flex-wrap gap-4 items-center justify-between">
              <Button onClick={handleLocationClick} variant="outline">
                  <LocateFixed className="mr-2 h-4 w-4" />
                  Find My Position
              </Button>
              <div className="flex gap-4">
                  <div className="flex items-center gap-2 text-xs">
                      <div className="w-3 h-3 rounded-full bg-destructive" />
                      <span>High Priority Hotspot</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                      <div className="w-3 h-3 rounded-full bg-accent" />
                      <span>Regular Issue</span>
                  </div>
              </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
