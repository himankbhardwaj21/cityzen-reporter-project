
'use client';
import { useState, useRef, useEffect } from 'react';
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
import { Camera, FileImage, Loader2, MapPin, Tag, Globe } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { suggestIssueTypeFromImage } from '@/ai/flows/suggest-issue-type-from-image';
import { predictIssueSeverity } from '@/ai/flows/predict-issue-severity';
import { suggestDepartmentForIssue } from '@/ai/flows/suggest-department-for-issue';
import { useFirestore, useUser, errorEmitter, FirestorePermissionError } from '@/firebase';
import { doc, setDoc, increment } from 'firebase/firestore';
import { useRouter, useSearchParams } from 'next/navigation';
import { states, cities } from '@/lib/locations';

const issueSchema = z.object({
  category: z.string().min(1, { message: 'Please select a category.' }),
  state: z.string().min(1, { message: 'Please select a state.' }),
  city: z.string().min(1, { message: 'Please select a city.' }),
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
  const searchParams = useSearchParams();
  const { user } = useUser();
  const firestore = useFirestore();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<IssueFormValues>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      category: '',
      state: searchParams.get('state') || '',
      city: searchParams.get('city') || '',
      location: '',
      description: '',
      image: '',
    },
  });

  const selectedState = form.watch('state');
  const availableCities = selectedState ? cities[selectedState] || [] : [];

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const dataUri = reader.result as string;
        setImagePreview(dataUri);
        form.setValue('image', dataUri);
        
        setIsAiLoading(true);
        try {
            const [suggestion, severity] = await Promise.all([
                suggestIssueTypeFromImage({ photoDataUri: dataUri }),
                predictIssueSeverity({ photoDataUri: dataUri, description: form.getValues('description') })
            ]);

            if (suggestion.suggestedIssueType && issueCategories.includes(suggestion.suggestedIssueType)) {
                form.setValue('category', suggestion.suggestedIssueType);
            }
            if(severity.severity) {
                toast({
                    title: "AI Analysis Complete",
                    description: `Issue categorized as '${suggestion.suggestedIssueType}' with ${severity.severity} severity.`,
                  });
            }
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
    if (!user || !firestore) return;

    try {
        const reportId = crypto.randomUUID();
        const { suggestedDepartment } = await suggestDepartmentForIssue({ issueDescription: data.description });
        
        const reportData = {
            id: reportId,
            userId: user.uid,
            category: data.category,
            state: data.state,
            city: data.city,
            location: data.location,
            description: data.description,
            imageUrl: data.image || '',
            status: 'Pending',
            priority: 'Medium',
            departmentId: suggestedDepartment || 'General Maintenance',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
        };

        const reportDocRef = doc(firestore, 'users', user.uid, 'issueReports', reportId);
        const userDocRef = doc(firestore, 'users', user.uid);

        setDoc(reportDocRef, reportData).catch(async (err) => {
            errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: reportDocRef.path,
                operation: 'create',
                requestResourceData: reportData
            }));
        });

        setDoc(userDocRef, { rewardPoints: increment(10) }, { merge: true }).catch(async (err) => {
             errorEmitter.emit('permission-error', new FirestorePermissionError({
                path: userDocRef.path,
                operation: 'update',
                requestResourceData: { rewardPoints: 10 }
            }));
        });

        toast({
            title: 'Issue Reported!',
            description: 'Your report has been submitted. You earned 10 reward points!',
        });

        router.push('/dashboard/my-reports');
    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: error.message || 'Could not process your report.',
        });
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle>Report a New Issue</CardTitle>
        <CardDescription>
          Provide details about the civic issue. You'll earn 10 points for every verified report.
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

                <div className="grid grid-cols-2 gap-4">
                    <FormField
                    control={form.control}
                    name="state"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel className="flex items-center gap-2"><Globe className="h-4 w-4" />State</FormLabel>
                        <Select onValueChange={(v) => { field.onChange(v); form.setValue('city', ''); }} value={field.value}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select State" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {states.map((s) => (
                                <SelectItem key={s.value} value={s.value}>
                                {s.label}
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
                    name="city"
                    render={({ field }) => (
                        <FormItem>
                        <FormLabel>City</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value} disabled={!selectedState}>
                            <FormControl>
                            <SelectTrigger>
                                <SelectValue placeholder="Select City" />
                            </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                            {availableCities.map((c) => (
                                <SelectItem key={c.value} value={c.value}>
                                {c.label}
                                </SelectItem>
                            ))}
                            </SelectContent>
                        </Select>
                        <FormMessage />
                        </FormItem>
                    )}
                    />
                </div>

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
                          placeholder="Describe the issue in detail."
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
                        <p className="mt-2 text-sm">Upload an image to get AI categorization</p>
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
                <Button type="submit" disabled={form.formState.isSubmitting}>
                    {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Submit Report & Earn Points
                </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
