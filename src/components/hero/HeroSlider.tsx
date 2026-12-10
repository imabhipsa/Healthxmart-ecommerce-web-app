"use client";

import { useState, useEffect } from "react";
import { useConfigStore } from "@/lib/store/config-store";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface SlideData {
  id: number;
  title: string;
  subtitle: string;
  description: string;
  imageUrl: string;
  primaryButtonText: string;
  secondaryButtonText: string;
  backgroundColor: string;
}

// Demo slides data
const demoSlides: SlideData[] = [
  {
    id: 1,
    title: "Premium Health Products",
    subtitle: "Your Wellness Journey Starts Here",
    description: "Discover our curated selection of premium health and wellness products designed to help you live your best life.",
    imageUrl: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&h=600&fit=crop&crop=center",
    primaryButtonText: "Shop Now",
    secondaryButtonText: "Learn More",
    backgroundColor: "from-blue-600 to-purple-600",
  },
  {
    id: 2,
    title: "Natural Supplements",
    subtitle: "Pure • Organic • Effective",
    description: "Experience the power of nature with our organic supplements made from the finest natural ingredients.",
    imageUrl: "https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800&h=600&fit=crop&crop=center",
    primaryButtonText: "Explore Products",
    secondaryButtonText: "View Catalog",
    backgroundColor: "from-green-600 to-teal-600",
  },
  {
    id: 3,
    title: "Fitness & Nutrition",
    subtitle: "Fuel Your Active Lifestyle",
    description: "Get the nutrition and supplements you need to support your fitness goals and maintain peak performance.",
    imageUrl: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=800&h=600&fit=crop&crop=center",
    primaryButtonText: "Get Started",
    secondaryButtonText: "View Plans",
    backgroundColor: "from-orange-600 to-red-600",
  },
  {
    id: 4,
    title: "Expert Care",
    subtitle: "Trusted by Healthcare Professionals",
    description: "Join thousands of satisfied customers who trust our quality products and expert recommendations.",
    imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1f?w=800&h=600&fit=crop&crop=center",
    primaryButtonText: "Consult Now",
    secondaryButtonText: "Read Reviews",
    backgroundColor: "from-indigo-600 to-blue-600",
  },
];

export function HeroSlider() {
  const configStore = useConfigStore();
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        prevSlide();
      } else if (e.key === 'ArrowRight') {
        nextSlide();
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, []);

  // Auto-advance slides
  useEffect(() => {
    const interval = setInterval(() => {
      if (!isAnimating) {
        nextSlide();
      }
    }, 5000); // Change slide every 5 seconds

    return () => clearInterval(interval);
  }, [currentSlide, isAnimating]);

  const nextSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide((prev) => (prev + 1) % demoSlides.length);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const prevSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide((prev) => (prev - 1 + demoSlides.length) % demoSlides.length);
    setTimeout(() => setIsAnimating(false), 500);
  };

  const goToSlide = (index: number) => {
    if (isAnimating || index === currentSlide) return;
    setIsAnimating(true);
    setCurrentSlide(index);
    setTimeout(() => setIsAnimating(false), 500);
  };

  if (!mounted) {
    return (
      <section className="relative h-[70vh] bg-gray-100 overflow-hidden">
        <div className="absolute inset-0 bg-gray-200 animate-pulse" />
      </section>
    );
  }

  const themeColors = configStore?.config?.themeColors || {
    primary: "#3B82F6",
    secondary: "#8B5CF6",
    accent: "#EF4444",
  };

  const slide = demoSlides[currentSlide];

  return (
    <section className="relative h-[70vh] md:h-[80vh] lg:h-[90vh] overflow-hidden bg-gray-900">
      {/* Background gradient */}
      <div 
        className={`absolute inset-0 bg-gradient-to-r ${slide.backgroundColor} opacity-90 transition-all duration-1000 ease-in-out`}
      />
      
      {/* Background image */}
      <div className="absolute inset-0">
        <Image
          src={slide.imageUrl}
          alt={slide.title}
          fill
          className="object-cover transition-transform duration-1000 ease-in-out"
          style={{
            transform: isAnimating ? 'scale(1.1)' : 'scale(1)',
          }}
          priority={currentSlide === 0}
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-black/30" />
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="container mx-auto px-6 sm:px-8 lg:px-12 xl:px-16">
          <div className="max-w-3xl">
            <div 
              className={`transform transition-all duration-700 ease-out ${
                isAnimating ? 'translate-x-8 opacity-0' : 'translate-x-0 opacity-100'
              }`}
            >
              <p className="text-lg md:text-xl font-medium text-white/90 mb-4">
                {slide.subtitle}
              </p>
              <h1 className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-white mb-6 leading-tight">
                {slide.title}
              </h1>
              <p className="text-lg md:text-xl text-white/90 mb-8 leading-relaxed max-w-2xl">
                {slide.description}
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  size="lg"
                  className="bg-white text-gray-900 hover:bg-gray-100 transition-all duration-200 font-semibold"
                >
                  {slide.primaryButtonText}
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-2 border-white text-white hover:bg-white hover:text-gray-900 transition-all duration-200"
                >
                  {slide.secondaryButtonText}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation arrows */}
      <button
        onClick={prevSlide}
        disabled={isAnimating}
        className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 transition-all duration-200 disabled:opacity-50"
      >
        <ChevronLeft className="w-6 h-6 text-white" />
      </button>
      
      <button
        onClick={nextSlide}
        disabled={isAnimating}
        className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 z-20 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-full p-3 transition-all duration-200 disabled:opacity-50"
      >
        <ChevronRight className="w-6 h-6 text-white" />
      </button>

      {/* Slide indicators */}
      <div className="absolute bottom-6 md:bottom-8 left-1/2 -translate-x-1/2 z-20 flex space-x-3">
        {demoSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              index === currentSlide
                ? 'bg-white scale-125'
                : 'bg-white/50 hover:bg-white/75'
            }`}
          />
        ))}
      </div>

      {/* Progress bar */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-white/20 z-20">
        <div 
          className="h-full bg-white transition-all duration-100 ease-linear"
          style={{
            width: `${((currentSlide + 1) / demoSlides.length) * 100}%`,
          }}
        />
      </div>
    </section>
  );
}