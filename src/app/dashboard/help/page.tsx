'use client';

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { LifeBuoy, Mail, MessageSquare, Phone, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";

const faqs = [
  {
    question: "How do I report a new civic issue?",
    answer: "Go to the 'Report an Issue' tab in your sidebar. Upload a photo, describe the problem, and our AI will automatically route it to the correct department."
  },
  {
    question: "What are reward points?",
    answer: "You earn 10 points for every verified report you submit. These points can be redeemed for community benefits or cash rewards in the 'Leaderboard' section."
  },
  {
    question: "How long does it take to resolve an issue?",
    answer: "Resolution times vary by category. You can view the specific SLA (Service Level Agreement) targets in your dashboard. Most issues are addressed within 24-72 hours."
  },
  {
    question: "Is my personal data safe?",
    answer: "Yes, your data is stored securely in Firebase. Government officials only see the details necessary to resolve the reported issue."
  }
];

export default function HelpPage() {
  const supportEmail = "cityzensupport@gmail.com";
  const forumUrl = "https://groups.google.com/g/cityzen-reporter-community";

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LifeBuoy className="h-5 w-5 text-primary" />
            Help & Support Center
          </CardTitle>
          <CardDescription>
            Need assistance? We're here to help you navigate the CityZen Reporter platform.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card className="bg-primary/5 border-primary/20">
              <CardHeader className="p-4">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Mail className="h-4 w-4 text-primary" />
                  Email Support
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-sm text-muted-foreground mb-4">
                  For technical issues, feedback, or detailed inquiries, reach out to our team.
                </p>
                <Button className="w-full gap-2" variant="outline" asChild>
                  <a href={`mailto:${supportEmail}`}>
                    {supportEmail}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </Button>
              </CardContent>
            </Card>

            <Card className="bg-accent/5 border-accent/20">
              <CardHeader className="p-4">
                <CardTitle className="text-sm flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-accent" />
                  Community Forum
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-0">
                <p className="text-sm text-muted-foreground mb-4">
                  Join our community groups to discuss local infrastructure and city improvements.
                </p>
                <Button className="w-full gap-2" variant="outline" asChild>
                  <a href={forumUrl} target="_blank" rel="noopener noreferrer">
                    Join Discussion
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold border-b pb-2">Frequently Asked Questions</h3>
            <Accordion type="single" collapsible className="w-full">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`}>
                  <AccordionTrigger className="text-sm text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <div className="p-4 bg-muted rounded-lg border border-dashed flex flex-col items-center text-center">
            <p className="text-xs text-muted-foreground italic">
              "Working together for a cleaner, safer, and smarter city."
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
