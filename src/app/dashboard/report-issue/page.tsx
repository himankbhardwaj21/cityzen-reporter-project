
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
import { Camera, FileImage, Loader2, MapPin, Tag } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { suggestIssueTypeFromImage } from '@/ai/flows/suggest-issue-type-from-image';
import { predictIssueSeverity } from '@/ai/flows/predict-issue-severity';

const issueSchema = z.object({
  category: z.string().min(1, { message: 'Please select a category.' }),
  location: z.string().min(1, { message: 'Please enter a location.' }),
  description: z.string().min(10, { message: 'Please provide a detailed description.' }),
  image: z.any().optional(),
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
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const form = useForm<IssueFormValues>({
    resolver: zodResolver(issueSchema),
    defaultValues: {
      category: '',
      location: '',
      description: '',
    },
  });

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
                toast({
                  title: "AI Suggestion",
                  description: `We've categorized this as a '${suggestion.suggestedIssueType}' issue based on the image.`,
                });
            }
            if(severity.severity) {
                toast({
                    title: "AI Severity Prediction",
                    description: `This issue seems to be of '${severity.severity}' severity. ${severity.reason}`,
                  });
            }
        } catch (error) {
            console.error("AI analysis failed:", error);
            toast({
                variant: 'destructive',
                title: 'AI Analysis Failed',
                description: 'Could not analyze the image. Please select a category manually.',
            });
        } finally {
            setIsAiLoading(false);
        }

      };
      reader.readAsDataURL(file);
    }
  };

  const onSubmit = (data: IssueFormValues) => {
    console.log(data);
    toast({
      title: 'Issue Reported',
      description: 'Thank you for your submission. Your report is being processed.',
    });
    form.reset();
    setImagePreview(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Report a New Issue</CardTitle>
        <CardDescription>
          Fill out the form below to report a civic issue. Your contribution helps improve our city.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-8">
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
                      <FormLabel className="flex items-center gap-2"><MapPin className="h-4 w-4" />Location</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g., Corner of Main St & 1st Ave" {...field} />
                      </FormControl>
                      <FormDescription>
                        Be as specific as possible.
                      </FormDescription>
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
                          rows={5}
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
                <div className="w-full aspect-video rounded-md border-2 border-dashed bg-muted flex items-center justify-center relative">
                  {isAiLoading && (
                    <div className="absolute inset-0 bg-background/80 flex items-center justify-center z-10">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <p className="ml-2 text-muted-foreground">AI is analyzing...</p>
                    </div>
                  )}
                  {imagePreview ? (
                    <img src={imagePreview} alt="Issue preview" className="object-cover h-full w-full rounded-md" />
                  ) : (
                    <div className="text-center text-muted-foreground">
                        <Camera className="mx-auto h-12 w-12" />
                        <p className="mt-2">Click button to upload an image</p>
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
                  Upload Image
                </Button>
              </div>
            </div>

            <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Submit Report
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
