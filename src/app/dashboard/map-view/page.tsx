
'use client';
import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Map as MapIcon, LocateFixed, AlertCircle } from "lucide-react";
import { Map, Marker } from "pigeon-maps";
import { useToast } from "@/hooks/use-toast";

export default function MapViewPage() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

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
            description: "Please enable location services in your browser to see your live position.",
          });
        }
      );
    } else {
      setError("Geolocation is not supported by your browser.");
      toast({
        variant: "destructive",
        title: "Geolocation Not Supported",
        description: "Your browser does not support geolocation.",
      });
    }
  };

  // Center of India
  const indiaCenter: [number, number] = [20.5937, 78.9629];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapIcon className="h-5 w-5" />
          Issues Map View
        </CardTitle>
        <CardDescription>
          A geographic visualization of all reported issues. Centered on India.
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
        
        <div className="h-[60vh] w-full rounded-md overflow-hidden border">
          <Map
            defaultCenter={indiaCenter}
            defaultZoom={5}
            center={location ? [location.latitude, location.longitude] : indiaCenter}
            zoom={location ? 14 : 5}
          >
            {location && (
              <Marker 
                width={50}
                anchor={[location.latitude, location.longitude]} 
                color="hsl(var(--primary))" 
              />
            )}
          </Map>
        </div>

        {!location && (
            <div className="mt-4">
                <Button onClick={handleLocationClick}>
                    <LocateFixed className="mr-2 h-4 w-4" />
                    Allow Current Location
                </Button>
            </div>
        )}

        <div className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <LocateFixed className="h-4 w-4" />
            {location 
                ? `Your Location: ${location.latitude.toFixed(4)}, ${location.longitude.toFixed(4)}`
                : 'Click the button to show your live location.'
            }
        </div>
      </CardContent>
    </Card>
  );
}
