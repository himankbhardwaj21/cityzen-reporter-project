
'use client';
import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Globe, Loader2, ExternalLink, ShieldCheck, Plus, Trash2, Lock, Edit2, Tag } from "lucide-react"
import { useCollection, useFirebase, useMemoFirebase, useDoc, errorEmitter, FirestorePermissionError } from "@/firebase"
import { collection, doc, setDoc, deleteDoc } from "firebase/firestore"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

const serviceSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().min(10, "Description must be at least 10 characters"),
  url: z.string().url("Please enter a valid URL"),
  category: z.string().min(1, "Please select a category"),
});

type ServiceFormValues = z.infer<typeof serviceSchema>;

const categories = [
  { value: "health", label: "Health Help" },
  { value: "transport", label: "Transport" },
  { value: "safety", label: "Safety & Law" },
  { value: "infrastructure", label: "Infrastructure" },
  { value: "education", label: "Education" },
  { value: "agriculture", label: "Agriculture" },
  { value: "cybersecurity", label: "Cybersecurity" },
  { value: "jobs", label: "Jobs & Skills" },
];

export default function ManagePublicServicesPage() {
  const { firestore, user } = useFirebase();
  const { toast } = useToast();
  const [isAdding, setIsAdding] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingService, setEditingService] = useState<any>(null);

  // Fetch user profile to verify role
  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  
  const { data: userData, isLoading: isUserLoading } = useDoc(userDocRef);

  const servicesQuery = useMemoFirebase(() => {
    if (!firestore || !userData || userData.role !== 'admin') return null;
    return collection(firestore, 'publicServices');
  }, [firestore, userData]);

  const { data: services, isLoading: isServicesLoading } = useCollection(servicesQuery);

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: '',
      description: '',
      url: '',
      category: '',
    },
  });

  const onSubmit = async (values: ServiceFormValues) => {
    if (!firestore) return;
    setIsAdding(true);
    
    const serviceId = editingService?.id || crypto.randomUUID();
    const serviceData = {
      id: serviceId,
      ...values,
    };

    const serviceDocRef = doc(firestore, 'publicServices', serviceId);

    setDoc(serviceDocRef, serviceData, { merge: true })
      .then(() => {
        toast({
          title: editingService ? "Service Updated" : "Service Added",
          description: `${values.name} has been successfully saved.`,
        });
        setIsDialogOpen(false);
        form.reset();
        setEditingService(null);
      })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: serviceDocRef.path,
          operation: editingService ? 'update' : 'create',
          requestResourceData: serviceData
        }));
      })
      .finally(() => {
        setIsAdding(false);
      });
  };

  const handleDelete = async (serviceId: string, serviceName: string) => {
    if (!firestore) return;
    
    const serviceDocRef = doc(firestore, 'publicServices', serviceId);
    
    deleteDoc(serviceDocRef)
      .then(() => {
        toast({
          title: "Service Removed",
          description: `${serviceName} has been removed from the portal.`,
        });
      })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: serviceDocRef.path,
          operation: 'delete'
        }));
      });
  };

  const openEdit = (service: any) => {
    setEditingService(service);
    form.reset({
      name: service.name,
      description: service.description,
      url: service.url,
      category: service.category,
    });
    setIsDialogOpen(true);
  };

  const openAdd = () => {
    setEditingService(null);
    form.reset({
      name: '',
      description: '',
      url: '',
      category: '',
    });
    setIsDialogOpen(true);
  };

  if (isUserLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!userData || userData.role !== 'admin') {
    return (
        <Card className="border-destructive/50 max-w-2xl mx-auto mt-12">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-destructive">
                    <Lock className="h-5 w-5" />
                    Access Denied
                </CardTitle>
                <CardDescription>
                    Only administrators can manage the public service portal.
                </CardDescription>
            </CardHeader>
        </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Digital Service Management
              </CardTitle>
              <CardDescription>
                Configure digital public services categories shown to citizens.
              </CardDescription>
            </div>
            
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) setEditingService(null);
            }}>
              <DialogTrigger asChild>
                <Button className="gap-2" onClick={openAdd}>
                  <Plus className="h-4 w-4" />
                  Add New Portal
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{editingService ? "Edit Public Service" : "Add Public Service"}</DialogTitle>
                  <DialogDescription>
                    {editingService 
                      ? "Update the details for this external government service." 
                      : "Create a new link to an external government or municipal service portal."}
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Service Category</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select Category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {categories.map((cat) => (
                                <SelectItem key={cat.value} value={cat.value}>
                                  {cat.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Service Name</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Scholarship Tracker" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Briefly describe what this service provides..." 
                              className="resize-none"
                              {...field} 
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="url"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Portal URL</FormLabel>
                          <FormControl>
                            <Input placeholder="https://service-portal.gov.in" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter className="pt-4">
                      <Button type="submit" disabled={isAdding}>
                        {isAdding && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {editingService ? "Save Changes" : "Add Service"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isServicesLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {services?.map((service) => (
                <Card key={service.id} className="bg-muted/30 group relative">
                  <CardHeader className="p-4 pb-2">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <CardTitle className="text-sm">{service.name}</CardTitle>
                        <Badge variant="outline" className="text-[9px] uppercase tracking-wider flex items-center gap-1 w-fit">
                          <Tag className="h-2 w-2" />
                          {categories.find(c => c.value === service.category)?.label || service.category}
                        </Badge>
                      </div>
                      <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6"
                          onClick={() => openEdit(service)}
                        >
                          <Edit2 className="h-3 w-3" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-6 w-6 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(service.id, service.name)}
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0 space-y-3">
                    <p className="text-xs text-muted-foreground line-clamp-2">
                      {service.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <Badge variant="outline" className="text-[10px] flex gap-1 items-center">
                        <ShieldCheck className="h-2 w-2 text-green-500" />
                        Verified
                      </Badge>
                      <Button variant="ghost" size="sm" className="h-7 text-xs gap-1" asChild>
                        <a href={service.url} target="_blank" rel="noopener noreferrer">
                          Visit <ExternalLink className="h-3 w-3" />
                        </a>
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {(!services || services.length === 0) && (
                <div className="col-span-full text-center py-12 text-muted-foreground border-2 border-dashed rounded-lg">
                  <Globe className="mx-auto h-12 w-12 opacity-20 mb-4" />
                  <p>No services configured</p>
                  <p className="text-xs mt-1">Click "Add New Portal" to get started.</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
