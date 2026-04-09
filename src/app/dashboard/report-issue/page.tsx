
'use client';
import { useState, useRef } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Camera, FileImage, Loader2, MapPin, Tag, BrainCircuit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { suggestIssueTypeFromImage } from '@/ai/flows/suggest-issue-type-from-image';
import { predictIssueSeverity } from '@/ai/flows/predict-issue-severity';
import { suggestDepartmentForIssue } from '@/ai/flows/suggest-department-for-issue';
import { useFirestore, useUser, errorEmitter, FirestorePermissionError, useDoc, useMemoFirebase } from '@/firebase';
import { doc, setDoc, increment } from 'firebase/firestore';
import { useRouter } from 'next/navigation';
import { getStateLabel, getCityLabel } from '@/lib/locations';

const issueSchema = z.object({
  category: z.string().min(1, { message: 'Please select a category.' }),
  location: z.string().min(1, { message: 'Please enter a detailed location.' }),
  description: z.string().min(10, { message: 'Please provide a detailed description.' }),
  image: z.string().optional(),
});

type IssueFormValues = z.infer<typeof issueSchema>;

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

export default function ReportIssuePage() {
  const { toast } = useToast();
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const userDocRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return doc(firestore, 'users', user.uid);
  }, [firestore, user]);
  const { data: userData } = useDoc(userDocRef);

  const form = useForm<IssueFormValues>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      category: '',
      location: '',
      description: '',
      image: '',
    },
  });

  const compressImage = async (dataUri: string): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        const max_size = 1024;

        if (width > height) {
          if (width > max_size) {
            height *= max_size / width;
            width = max_size;
          }
        } else {
          if (height > max_size) {
            width *= max_size / height;
            height = max_size;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.src = dataUri;
    });
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const rawDataUri = reader.result as string;
        const compressedDataUri = await compressImage(rawDataUri);
        setImagePreview(compressedDataUri);
        form.setValue('image', compressedDataUri);
        
        setIsAiLoading(true);
        try {
            const suggestion = await suggestIssueTypeFromImage({ photoDataUri: compressedDataUri });

            if (suggestion.suggestedIssueType && issueCategories.includes(suggestion.suggestedIssueType)) {
                form.setValue('category', suggestion.suggestedIssueType);
            }
            
            toast({
                title: "AI Analysis Complete",
                description: `Issue visually identified as '${suggestion.suggestedIssueType}'.`,
            });
        } catch (error) {
            console.error("AI analysis failed:", error);
        } finally {
            setIsAiLoading(false);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = async (data: IssueFormValues) => {
    if (!user || !firestore || !userData) return;

    try {
        const reportId = crypto.randomUUID();
        
        let suggestedDept = 'General Maintenance';
        let predictedPriority = 'Medium';

        // Try AI triage but fallback if service is busy/unavailable
        try {
          const deptResponse = await suggestDepartmentForIssue({ 
            category: data.category, 
            description: data.description 
          });
          if (deptResponse?.suggestedDepartment) {
            suggestedDept = deptResponse.suggestedDepartment;
          }

          const severityResponse = await predictIssueSeverity({ 
            photoDataUri: data.image || undefined, 
            description: data.description 
          });
          if (severityResponse?.severity) {
            predictedPriority = severityResponse.severity.charAt(0).toUpperCase() + severityResponse.severity.slice(1);
          }
        } catch (aiError) {
          console.warn("AI Triage service unavailable, using fallbacks:", aiError);
          // We don't throw here so the user can still submit the report
        }
        
        const reportData = {
            id: reportId,
            userId: user.uid,
            category: data.category,
            state: userData.state,
            city: userData.city,
            location: data.location,
            description: data.description,
            imageUrl: data.image || '',
            status: 'Pending',
            priority: predictedPriority,
            departmentId: suggestedDept,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        const reportDocRef = doc(firestore, 'users', user.uid, 'issueReports', reportId);
        const userRef = doc(firestore, 'users', user.uid);

        // Explicitly await the setDoc to ensure rules are checked and operation finishes
        await setDoc(reportDocRef, reportData).catch(async (err) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: reportDocRef.path,
                operation: 'create',
                requestResourceData: reportData
            }));
            throw err;
        });

        // Award reward points for the report
        await setDoc(userRef, { rewardPoints: increment(10) }, { merge: true }).catch(async (err) => {
             errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: userRef.path,
                operation: 'update',
                requestResourceData: { rewardPoints: 10 }
            }));
        });

        toast({
            title: 'Issue Reported!',
            description: `Successfully submitted. You earned 10 points!`,
        });

        router.push('/dashboard/my-reports');
    } catch (error: any) {
        console.error("Submission error:", error);
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: error.message || 'Could not process your report. Please try again.',
        });
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Report a New Issue</CardTitle>
        <CardDescription>
          Reporting for <strong>{getCityLabel(userData?.state, userData?.city)}, {getStateLabel(userData?.state)}</strong>. AI will triage your report automatically.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><Tag className="h-4 w-4" />Category</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select an issue category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {issueCategories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category}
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
                  name="location"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center gap-2"><MapPin className="h-4 w-4" />Specific Address</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Near the main gate of Central Park" {...field} />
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
                          placeholder="Describe the issue in detail. AI uses this to route to the correct department."
                          className="resize-none"
                          rows={4}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="space-y-4">
                <FormLabel className="flex items-center gap-2"><FileImage className="h-4 w-4" />Issue Image</FormLabel>
                <div className="w-full aspect-video rounded-md border-2 border-dashed bg-muted flex items-center justify-center relative overflow-hidden">
                  {isAiLoading && (
                    <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-10">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="ml-2 text-muted-foreground">AI is analyzing...</p>
                    </div>
                  )}
                  {imagePreview ? (
                    <img src={imagePreview} alt="Issue preview" className="object-cover h-full w-full" />
                  ) : (
                    <div className="text-center text-muted-foreground p-4">
                        <Camera className="mx-auto h-12 w-12" />
                        <p className="mt-2 text-sm">Upload an image for visual AI analysis</p>
                    </div>
                  )}
                </div>
                 <FormField
                  control={form.control}
                  name="image"
                  render={({ field }) => (
                    <FormItem className="sr-only">
                      <FormControl>
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={handleImageChange}
                          ref={fileInputRef}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="button" variant="outline" className="w-full" onClick={() => fileInputRef.current?.click()}>
                  {imagePreview ? 'Change Image' : 'Upload Image'}
                </Button>
              </div>
            </div>

            <div className="flex justify-end gap-4">
                <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
                <Button type="submit" disabled={form.formState.isSubmitting || !userData}>
                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    <BrainCircuit className="mr-2 h-4 w-4" />
                    AI Triage & Submit
                </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
