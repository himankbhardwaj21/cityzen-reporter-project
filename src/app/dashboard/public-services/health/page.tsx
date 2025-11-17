
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HeartPulse, Bed, CalendarPlus, Video, FileText } from "lucide-react";

const healthServices = [
  {
    title: "Real-time Hospital Bed Availability",
    description: "Check bed availability in government hospitals near you in real-time.",
    icon: Bed,
    link: "#",
  },
  {
    title: "Digital Queue & Appointment Booking",
    description: "Book appointments and manage your queue position digitally for all government hospitals.",
    icon: CalendarPlus,
    link: "#",
  },
  {
    title: "Remote Doctor Consultations",
    description: "Connect with doctors for consultations from rural Primary Health Centres (PHCs).",
    icon: Video,
    link: "#",
  },
  {
    title: "National Health Record Access",
    description: "Access your unified health records from anywhere through the app.",
    icon: FileText,
    link: "#",
  },
];

export default function HealthPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HeartPulse className="h-5 w-5" />
            Health Services
          </CardTitle>
          <CardDescription>
            Access a range of digital public health services.
          </CardDescription>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {healthServices.map((service) => (
          <Card key={service.title}>
            <CardHeader className="flex flex-row items-start justify-between space-y-0">
                <div className="space-y-1.5">
                    <CardTitle className="text-lg">{service.title}</CardTitle>
                    <CardDescription>{service.description}</CardDescription>
                </div>
                <div className="p-3 bg-primary/10 rounded-md">
                    <service.icon className="h-6 w-6 text-primary" />
                </div>
            </CardHeader>
            <CardContent>
              <Button>
                Access Service
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
