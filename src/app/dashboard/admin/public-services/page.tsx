'use client';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Globe, Loader2, ExternalLink, ShieldCheck } from "lucide-react"
import { useCollection, useFirebase, useMemoFirebase } from "@/firebase"
import { collection } from "firebase/firestore"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"

export default function ManagePublicServicesPage() {
  const { firestore } = useFirebase();

  const servicesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'publicServices');
  }, [firestore]);

  const { data: services, isLoading } = useCollection(servicesQuery);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Digital Service Management
          </CardTitle>
          <CardDescription>
            Configure and monitor the external public service portals offered to citizens.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {services?.map((service) => (
                <Card key={service.id} className="bg-muted/30">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex justify-between items-start">
                      <CardTitle className="text-sm">{service.name}</CardTitle>
                      <ShieldCheck className="h-4 w-4 text-green-500" />
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 space-y-3">
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {service.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-[10px]">Portal</Badge>
                      <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" asChild>
                        <a href={service.url} target="_blank" rel="noopener noreferrer">
                          Verify <ExternalLink className="h-3 w-3" />
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Card className="border-dashed flex items-center justify-center p-8 bg-transparent">
                <Button variant="outline" className="gap-2">
                  Add New Service Portal
                </Button>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
