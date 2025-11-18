import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Logo } from '@/components/icons';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function LandingPage() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-city-skyline');
  
  return (
    <div className="flex flex-col min-h-screen">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-background/80 backdrop-blur-sm fixed top-0 left-0 right-0 z-50">
        <Link href="/" className="flex items-center justify-center" prefetch={false}>
          <Logo className="h-8 w-8 text-primary" />
          <span className="ml-3 text-xl font-semibold">CityZen Reporter</span>
        </Link>
        <nav className="ml-auto flex gap-4 sm:gap-6">
          <Button asChild variant="ghost">
            <Link href="/login" prefetch={false}>
              Login
            </Link>
          </Button>
          <Button asChild>
            <Link href="/signup" prefetch={false}>
              Sign Up
            </Link>
          </Button>
        </nav>
      </header>
      <main className="flex-1">
        <section className="relative w-full h-[80vh] min-h-[600px] flex items-center justify-center">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              priority
              data-ai-hint={heroImage.imageHint}
            />
          )}
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative container px-4 md:px-6 text-center text-white space-y-6">
            <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl font-headline">
              Report Civic Issues. Build a Better City.
            </h1>
            <p className="max-w-[700px] mx-auto text-lg md:text-xl text-neutral-200">
              Your voice matters. Report problems, track progress, and contribute to making your community safer and cleaner.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild className="bg-accent hover:bg-accent/90 text-accent-foreground">
                <Link href="/dashboard" prefetch={false}>
                  Get Started
                </Link>
              </Button>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-background">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">Key Features</div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">A Platform for Change</h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  CityZen Reporter empowers you with the tools to make a real difference in your neighborhood.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:max-w-none mt-12">
              <div className="grid gap-2 p-4 rounded-lg hover:bg-card transition-colors">
                <h3 className="text-lg font-bold">Effortless Reporting</h3>
                <p className="text-sm text-muted-foreground">
                  Snap a photo, add a description, and our app automatically detects your location. Reporting issues like potholes or broken streetlights has never been easier.
                </p>
              </div>
              <div className="grid gap-2 p-4 rounded-lg hover:bg-card transition-colors">
                <h3 className="text-lg font-bold">Real-Time Tracking</h3>
                <p className="text-sm text-muted-foreground">
                  Stay updated on the status of your reports from "Pending" to "Resolved." Receive notifications as your issue is addressed by city departments.
                </p>
              </div>
              <div className="grid gap-2 p-4 rounded-lg hover:bg-card transition-colors">
                <h3 className="text-lg font-bold">AI-Powered Assistance</h3>
                <p className="text-sm text-muted-foreground">
                  Our smart system uses AI to categorize issues, suggest the right department, predict severity, and detect duplicates, ensuring efficient resolution.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="w-full py-12 md:py-24 lg:py-32 bg-muted">
          <div className="container px-4 md:px-6">
            <div className="grid items-center gap-6 lg:grid-cols-2 lg:gap-12">
              <div className="flex flex-col justify-center space-y-4">
                <div className="space-y-2">
                  <div className="inline-block rounded-lg bg-background px-3 py-1 text-sm">About Us</div>
                  <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">Our Mission</h2>
                  <p className="max-w-[600px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                    CityZen Reporter was founded on the belief that engaged citizens are the key to a thriving city. We provide a direct line of communication between residents and their local government, making it simple to report issues and see them resolved. Our goal is to foster transparency, accountability, and collaboration to build better communities for everyone.
                  </p>
                </div>
              </div>
              <Image
                src="https://picsum.photos/seed/community/600/400"
                alt="Community"
                width={600}
                height={400}
                className="mx-auto aspect-video overflow-hidden rounded-xl object-cover sm:w-full"
                data-ai-hint="community people"
              />
            </div>
          </div>
        </section>

      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t">
        <p className="text-xs text-muted-foreground">&copy; 2024 CityZen Reporter. All rights reserved.</p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4" prefetch={false}>
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}
