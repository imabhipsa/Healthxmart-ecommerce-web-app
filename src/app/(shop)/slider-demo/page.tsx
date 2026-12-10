"use client";

import { HeroSlider } from "@/components/hero/HeroSlider";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export default function SliderDemo() {
  return (
    <div className="min-h-screen">
      {/* Hero Slider */}
      <HeroSlider />
      
      {/* Demo Content */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 xl:px-16 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Hero Slider Demo
          </h2>
          <p className="text-lg text-gray-600 mb-8 max-w-3xl mx-auto">
            This is a demonstration of the new hero slider component with automatic transitions, 
            navigation controls, and responsive design. The slider features:
          </p>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-5xl mx-auto mb-12">
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="font-semibold mb-3">🖼️ Dynamic Images</h3>
              <p className="text-gray-600">High-quality demo images from Unsplash with smooth transitions</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="font-semibold mb-3">⏰ Auto-Advance</h3>
              <p className="text-gray-600">Automatic slide progression every 5 seconds with smooth animations</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="font-semibold mb-3">🎮 Navigation Controls</h3>
              <p className="text-gray-600">Arrow buttons, dot indicators, and progress bar for user control</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="font-semibold mb-3">📱 Responsive Design</h3>
              <p className="text-gray-600">Optimized for all screen sizes with adaptive typography</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="font-semibold mb-3">🎨 Theme Integration</h3>
              <p className="text-gray-600">Integrates with the site's color scheme and configuration</p>
            </div>
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="font-semibold mb-3">✨ Smooth Animations</h3>
              <p className="text-gray-600">Elegant slide transitions with fade and scale effects</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              The slider can be activated by setting the hero section design to "slider" in the admin configuration.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/">
                <Button variant="outline">
                  Back to Home
                </Button>
              </Link>
              <Link href="/admin/settings">
                <Button>
                  Configure Hero Section
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}