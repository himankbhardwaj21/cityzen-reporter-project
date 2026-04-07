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
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { 
  Timer, 
  Loader2, 
  AlertCircle, 
  Clock, 
  Plus, 
  Edit2, 
  Trash2,
  ChevronRight
} from "lucide-react"
import { useCollection, useFirebase, useMemoFirebase, errorEmitter, FirestorePermissionError } from "@/firebase"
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
  FormDescription,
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

const slaSchema = z.object({
  issueCategory: z.string().min(1, "Please select an issue category"),
  resolutionTimeHours: z.coerce.number().min(1, "Resolution time must be at least 1 hour"),
  escalationLadder: z.string().optional().describe("Comma separated list of escalation levels"),
});

type SLAFormValues = z.infer<typeof slaSchema>;

const issueCategories = [
  "Pothole",
  "Garbage",
  "Streetlight Failure",
  "Water Leakage",
  "Gas Leak",
  "Electric Spark",
  "Road Accident",
  "Fire Hazard",
  "Vandalism",
  "Other",
];

export default function SLAManagementPage() {
  const { firestore } = useFirebase();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingSla, setEditingSla] = useState<any>(null);

  const slasQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return collection(firestore, 'slas');
  }, [firestore]);

  const { data: slas, isLoading } = useCollection(slasQuery);

  const form = useForm<SLAFormValues>({
    resolver: zodResolver(slaSchema),
    defaultValues: {
      issueCategory: '',
      resolutionTimeHours: 24,
      escalationLadder: '',
    },
  });

  const onSubmit = async (values: SLAFormValues) => {
    if (!firestore) return;
    setIsSubmitting(true);

    const slaId = editingSla?.id || values.issueCategory.toLowerCase().replace(/\s+/g, '-');
    const escalationArray = values.escalationLadder 
      ? values.escalationLadder.split(',').map(s => s.trim()).filter(Boolean)
      : [];

    const slaData = {
      id: slaId,
      issueCategory: values.issueCategory,
      resolutionTimeHours: values.resolutionTimeHours,
      escalationLadder: escalationArray,
      updatedAt: new Date().toISOString(),
    };

    const slaDocRef = doc(firestore, 'slas', slaId);

    setDoc(slaDocRef, slaData, { merge: true })
      .then(() => {
        toast({
          title: editingSla ? "SLA Updated" : "SLA Created",
          description: `Resolution target for ${values.issueCategory} has been saved.`,
        });
        setIsDialogOpen(false);
        form.reset();
        setEditingSla(null);
      })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: slaDocRef.path,
          operation: editingSla ? 'update' : 'create',
          requestResourceData: slaData
        }));
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handleEdit = (sla: any) => {
    setEditingSla(sla);
    form.reset({
      issueCategory: sla.issueCategory,
      resolutionTimeHours: sla.resolutionTimeHours,
      escalationLadder: sla.escalationLadder?.join(', ') || '',
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (slaId: string, category: string) => {
    if (!firestore) return;
    
    const slaDocRef = doc(firestore, 'slas', slaId);
    deleteDoc(slaDocRef)
      .then(() => {
        toast({
          title: "SLA Removed",
          description: `Resolution targets for ${category} have been deleted.`,
        });
      })
      .catch(async (error) => {
        errorEmitter.emit('permission-error', new FirestorePermissionError({
          path: slaDocRef.path,
          operation: 'delete'
        }));
      });
  };

  const openAdd = () => {
    setEditingSla(null);
    form.reset({
      issueCategory: '',
      resolutionTimeHours: 24,
      escalationLadder: '',
    });
    setIsDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <CardTitle className="flex items-center gap-2">
                <Timer className="h-5 w-5" />
                SLA Configuration
              </CardTitle>
              <CardDescription>
                Define resolution time targets and escalation levels for civic issue categories.
              </CardDescription>
            </div>
            
            <Dialog open={isDialogOpen} onOpenChange={(open) => {
              setIsDialogOpen(open);
              if (!open) {
                setEditingSla(null);
                form.reset();
              }
            }}>
              <DialogTrigger asChild>
                <Button className="gap-2" onClick={openAdd}>
                  <Plus className="h-4 w-4" />
                  Define New SLA
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                  <DialogTitle>{editingSla ? "Edit Resolution Target" : "Define New SLA"}</DialogTitle>
                  <DialogDescription>
                    Set time-based expectations for resolving specific civic complaints.
                  </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                    <FormField
                      control={form.control}
                      name="issueCategory"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Issue Category</FormLabel>
                          <Select 
                            onValueChange={field.onChange} 
                            value={field.value}
                            disabled={!!editingSla}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select Category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {issueCategories.map((cat) => (
                                <SelectItem key={cat} value={cat}>
                                  {cat}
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
                      name="resolutionTimeHours"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Resolution Target (Hours)</FormLabel>
                          <FormControl>
                            <Input type="number" {...field} />
                          </FormControl>
                          <FormDescription>
                            Time allowed from reporting to "Resolved" status.
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="escalationLadder"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Escalation Ladder</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="e.g., Junior Engineer, Executive Engineer, Commissioner" 
                              className="resize-none"
                              {...field} 
                            />
                          </FormControl>
                          <FormDescription>
                            Levels of authority for delayed issues (comma separated).
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <DialogFooter className="pt-4">
                      <Button type="submit" disabled={isSubmitting}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        {editingSla ? "Save Changes" : "Create SLA"}
                      </Button>
                    </DialogFooter>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center p-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : !slas || slas.length === 0 ? (
            <div className="text-center p-12 text-muted-foreground border-2 border-dashed rounded-lg">
              <AlertCircle className="h-10 w-10 mx-auto opacity-20 mb-4" />
              <p className="text-lg font-medium">No SLA targets defined yet.</p>
              <p className="text-sm">Click "Define New SLA" to set resolution expectations.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Category</TableHead>
                  <TableHead>Resolution Target</TableHead>
                  <TableHead>Escalation Levels</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {slas.map((sla) => (
                  <TableRow key={sla.id}>
                    <TableCell className="font-bold">{sla.issueCategory}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Clock className="h-4 w-4 text-primary" />
                        <span className="font-medium">{sla.resolutionTimeHours} Hours</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap items-center gap-1">
                        {sla.escalationLadder && sla.escalationLadder.length > 0 ? (
                          sla.escalationLadder.map((level: string, i: number) => (
                            <div key={i} className="flex items-center gap-1">
                              <Badge variant="outline" className="text-[10px] font-normal border-primary/20 bg-primary/5">
                                {level}
                              </Badge>
                              {i < sla.escalationLadder.length - 1 && <ChevronRight className="h-3 w-3 text-muted-foreground" />}
                            </div>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground italic">None defined</span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8"
                          onClick={() => handleEdit(sla)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                          onClick={() => handleDelete(sla.id, sla.issueCategory)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
