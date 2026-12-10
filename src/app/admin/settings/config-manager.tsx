"use client";

import { useConfigStore } from "@/lib/store/config-store";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEffect, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import type { SiteConfig } from "@/convex/config";
import { toast } from "sonner";
import { useDebounceCallback } from "@/lib/hooks/useDebounce";
import { Settings, Palette, ToggleLeft, Layout, Share } from "lucide-react";

type CurrencyOption = {
  code: "USD" | "INR" | "EUR" | "GBP";
  symbol: string;
  label: string;
};

const CURRENCY_OPTIONS: CurrencyOption[] = [
  { code: "USD", symbol: "$", label: "US Dollar ($)" },
  { code: "INR", symbol: "₹", label: "Indian Rupee (₹)" },
  { code: "EUR", symbol: "€", label: "Euro (€)" },
  { code: "GBP", symbol: "£", label: "British Pound (£)" },
];

export function ConfigManager() {
  const configStore = useConfigStore();
  const [mounted, setMounted] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [localConfig, setLocalConfig] = useState<SiteConfig | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("general");
  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    if (configStore?.config) {
      setLocalConfig(configStore.config);
    }
  }, [configStore?.config]);

  useEffect(() => {
    if (!tabsRef.current) return;

    const activeElement = tabsRef.current.querySelector(
      '[data-state="active"]'
    ) as HTMLElement;
    if (!activeElement) return;

    const container = tabsRef.current;
    const scrollLeft =
      activeElement.offsetLeft -
      (container.offsetWidth - activeElement.offsetWidth) / 2;
    container.scrollTo({ left: scrollLeft, behavior: "smooth" });
  }, [activeTab]);

  // Debounced update function
  const debouncedUpdate = useDebounceCallback<
    [Partial<SiteConfig>],
    Promise<void>
  >(async (newConfig) => {
    try {
      setIsSaving(true);
      await configStore.updateConfig(newConfig);
      toast.success("Changes saved");
    } catch (error) {
      console.error("Failed to update config:", error);
      toast.error("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  }, 1000);

  // Handle local state updates
  const handleLocalUpdate = (update: Partial<SiteConfig>) => {
    if (!localConfig) return;

    const newConfig = {
      ...localConfig,
      ...update,
    };
    setLocalConfig(newConfig);
    debouncedUpdate(update);
  };

  if (!mounted) return null;
  if (!localConfig) return <LoadingSpinner />;

  const handleReset = async () => {
    try {
      await configStore.resetConfig();
      toast.success("Configuration reset to defaults");
    } catch (error) {
      console.error("Failed to reset config:", error);
      toast.error("Failed to reset configuration");
    }
  };

  const handleImageUpload = async (file: File) => {
    if (!file) return;

    try {
      setIsUploading(true);

      // Create FormData
      const formData = new FormData();
      formData.append("file", file);

      // Upload to Convex storage
      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText);
      }

      const { url } = await response.json();

      // Update config with new image URL
      handleLocalUpdate({
        heroSection: {
          ...localConfig.heroSection,
          imageUrl: url,
        },
      });

      toast.success("Image uploaded successfully");
    } catch (error) {
      console.error("Failed to upload image:", error);
      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to upload image. Please try again."
      );
    } finally {
      setIsUploading(false);
    }
  };

  const tabs = [
    { id: "general", label: "General", icon: Settings },
    { id: "theme", label: "Theme", icon: Palette },
    { id: "features", label: "Features", icon: ToggleLeft },
    { id: "hero", label: "Hero Section", icon: Layout },
    { id: "social", label: "Social Links", icon: Share },
  ];

  return (
    <div className="space-y-6 max-w-[1200px] mx-auto p-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-2">
          {isSaving && (
            <>
              <LoadingSpinner className="w-4 h-4" />
              <span className="text-sm text-muted-foreground">
                Saving changes...
              </span>
            </>
          )}
        </div>
        <Button
          variant="destructive"
          onClick={handleReset}
          className="w-full sm:w-auto"
        >
          Reset All
        </Button>
      </div>

      <Tabs
        defaultValue="general"
        className="space-y-6"
        value={activeTab}
        onValueChange={setActiveTab}
      >
        <div className="relative">
          {/* Mobile Tabs */}
          <TabsList
            ref={tabsRef}
            className="sm:hidden w-full grid grid-cols-2 gap-2 p-2 h-auto bg-transparent"
          >
            {tabs.map(({ id, label, icon: Icon }) => (
              <TabsTrigger
                key={id}
                value={id}
                className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground flex items-center justify-center gap-2 p-3 rounded-lg border bg-card hover:bg-accent transition-colors"
                onClick={() => setActiveTab(id)}
              >
                <Icon className="h-4 w-4" />
                <span className="text-sm font-medium">{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Desktop Tabs */}
          <TabsList
            ref={tabsRef}
            className="hidden sm:flex w-full h-auto p-1 overflow-x-auto flex-nowrap gap-1 no-scrollbar"
          >
            {tabs.map(({ id, label, icon: Icon }) => (
              <TabsTrigger
                key={id}
                value={id}
                className="flex-1 sm:flex-none min-w-[120px] px-4 py-2 flex items-center gap-2 data-[state=active]:bg-primary/10 data-[state=active]:text-primary transition-colors"
                onClick={() => setActiveTab(id)}
              >
                <Icon className="h-4 w-4" />
                <span className="whitespace-nowrap text-sm font-medium">
                  {label}
                </span>
              </TabsTrigger>
            ))}
          </TabsList>

          <style jsx global>{`
            .no-scrollbar::-webkit-scrollbar {
              display: none;
            }
            .no-scrollbar {
              -ms-overflow-style: none;
              scrollbar-width: none;
            }
          `}</style>
          <div className="absolute left-0 right-0 bottom-0 h-px bg-border hidden sm:block" />
        </div>

        <div className="mt-2 sm:mt-4">
          <TabsContent value="general">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">General Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="companyName">Company Name</Label>
                    <Input
                      id="companyName"
                      value={localConfig?.companyName ?? ""}
                      onChange={(e) =>
                        handleLocalUpdate({ companyName: e.target.value })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="currency">Currency</Label>
                    <select
                      id="currency"
                      value={localConfig?.currency?.code ?? "USD"}
                      onChange={(e) => {
                        const selectedCurrency = CURRENCY_OPTIONS.find(
                          (curr) => curr.code === e.target.value
                        );
                        if (selectedCurrency) {
                          handleLocalUpdate({
                            currency: {
                              code: selectedCurrency.code,
                              symbol: selectedCurrency.symbol,
                            },
                          });
                        }
                      }}
                      className="w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 bg-background"
                    >
                      {CURRENCY_OPTIONS.map((curr) => (
                        <option key={curr.code} value={curr.code}>
                          {curr.label}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={localConfig.description}
                      onChange={(e) =>
                        handleLocalUpdate({ description: e.target.value })
                      }
                      className="min-h-[100px]"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="contactEmail">Contact Email</Label>
                    <Input
                      id="contactEmail"
                      type="email"
                      value={localConfig.contactEmail}
                      onChange={(e) =>
                        handleLocalUpdate({ contactEmail: e.target.value })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="theme">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Theme Colors</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="primaryColor">Primary Color</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Input
                        id="primaryColor"
                        type="color"
                        value={localConfig.themeColors.primary}
                        onChange={(e) =>
                          handleLocalUpdate({
                            themeColors: {
                              ...localConfig.themeColors,
                              primary: e.target.value,
                            },
                          })
                        }
                        className="h-10"
                      />
                      <Input
                        value={localConfig.themeColors.primary}
                        onChange={(e) =>
                          handleLocalUpdate({
                            themeColors: {
                              ...localConfig.themeColors,
                              primary: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="secondaryColor">Secondary Color</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Input
                        id="secondaryColor"
                        type="color"
                        value={localConfig.themeColors.secondary}
                        onChange={(e) =>
                          handleLocalUpdate({
                            themeColors: {
                              ...localConfig.themeColors,
                              secondary: e.target.value,
                            },
                          })
                        }
                        className="h-10"
                      />
                      <Input
                        value={localConfig.themeColors.secondary}
                        onChange={(e) =>
                          handleLocalUpdate({
                            themeColors: {
                              ...localConfig.themeColors,
                              secondary: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="accentColor">Accent Color</Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <Input
                        id="accentColor"
                        type="color"
                        value={localConfig.themeColors.accent}
                        onChange={(e) =>
                          handleLocalUpdate({
                            themeColors: {
                              ...localConfig.themeColors,
                              accent: e.target.value,
                            },
                          })
                        }
                        className="h-10"
                      />
                      <Input
                        value={localConfig.themeColors.accent}
                        onChange={(e) =>
                          handleLocalUpdate({
                            themeColors: {
                              ...localConfig.themeColors,
                              accent: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="features">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Feature Toggles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid gap-6">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <Label htmlFor="enableSearch" className="cursor-pointer">
                      Enable Search
                    </Label>
                    <Switch
                      id="enableSearch"
                      checked={localConfig.features.enableSearch}
                      onCheckedChange={(checked: boolean) =>
                        handleLocalUpdate({
                          features: {
                            ...localConfig.features,
                            enableSearch: checked,
                          },
                        })
                      }
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <Label htmlFor="enableCart" className="cursor-pointer">
                      Enable Cart
                    </Label>
                    <Switch
                      id="enableCart"
                      checked={localConfig.features.enableCart}
                      onCheckedChange={(checked: boolean) =>
                        handleLocalUpdate({
                          features: {
                            ...localConfig.features,
                            enableCart: checked,
                          },
                        })
                      }
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <Label htmlFor="enableWishlist" className="cursor-pointer">
                      Enable Wishlist
                    </Label>
                    <Switch
                      id="enableWishlist"
                      checked={localConfig.features.enableWishlist}
                      onCheckedChange={(checked: boolean) =>
                        handleLocalUpdate({
                          features: {
                            ...localConfig.features,
                            enableWishlist: checked,
                          },
                        })
                      }
                    />
                  </div>
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                    <Label htmlFor="enableDarkMode" className="cursor-pointer">
                      Enable Dark Mode
                    </Label>
                    <Switch
                      id="enableDarkMode"
                      checked={localConfig.features.enableDarkMode}
                      onCheckedChange={(checked: boolean) =>
                        handleLocalUpdate({
                          features: {
                            ...localConfig.features,
                            enableDarkMode: checked,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="hero">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Hero Section</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="heroDesign">Hero Design</Label>
                    <select
                      id="heroDesign"
                      value={localConfig.heroSection.design}
                      onChange={(e) =>
                        handleLocalUpdate({
                          heroSection: {
                            ...localConfig.heroSection,
                            design: e.target.value as
                              | "default"
                              | "modern"
                              | "minimal",
                          },
                        })
                      }
                      className="w-full h-10 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500 bg-background"
                    >
                      <option value="default">Default Design</option>
                      <option value="modern">Modern Design</option>
                      <option value="minimal">Minimal Design</option>
                    </select>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="tagline">Tagline</Label>
                      <Input
                        id="tagline"
                        value={localConfig.heroSection.tagline}
                        onChange={(e) =>
                          handleLocalUpdate({
                            heroSection: {
                              ...localConfig.heroSection,
                              tagline: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="heading">Heading</Label>
                      <Input
                        id="heading"
                        value={localConfig.heroSection.heading}
                        onChange={(e) =>
                          handleLocalUpdate({
                            heroSection: {
                              ...localConfig.heroSection,
                              heading: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="heroDescription">Description</Label>
                    <Textarea
                      id="heroDescription"
                      value={localConfig.heroSection.description}
                      onChange={(e) =>
                        handleLocalUpdate({
                          heroSection: {
                            ...localConfig.heroSection,
                            description: e.target.value,
                          },
                        })
                      }
                      className="min-h-[100px]"
                    />
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="primaryBtn">Primary Button Text</Label>
                      <Input
                        id="primaryBtn"
                        value={localConfig.heroSection.primaryButtonText}
                        onChange={(e) =>
                          handleLocalUpdate({
                            heroSection: {
                              ...localConfig.heroSection,
                              primaryButtonText: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="secondaryBtn">
                        Secondary Button Text
                      </Label>
                      <Input
                        id="secondaryBtn"
                        value={localConfig.heroSection.secondaryButtonText}
                        onChange={(e) =>
                          handleLocalUpdate({
                            heroSection: {
                              ...localConfig.heroSection,
                              secondaryButtonText: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <Label htmlFor="showDiscount" className="cursor-pointer">
                        Show Discount
                      </Label>
                      <Switch
                        id="showDiscount"
                        checked={localConfig.heroSection.showDiscount}
                        onCheckedChange={(checked: boolean) =>
                          handleLocalUpdate({
                            heroSection: {
                              ...localConfig.heroSection,
                              showDiscount: checked,
                            },
                          })
                        }
                      />
                    </div>
                    {localConfig.heroSection.showDiscount && (
                      <div className="space-y-2">
                        <Label htmlFor="discountAmount">Discount Amount</Label>
                        <Input
                          id="discountAmount"
                          value={localConfig.heroSection.discountAmount}
                          onChange={(e) =>
                            handleLocalUpdate({
                              heroSection: {
                                ...localConfig.heroSection,
                                discountAmount: e.target.value,
                              },
                            })
                          }
                        />
                      </div>
                    )}
                  </div>

                  <div className="space-y-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                      <Label htmlFor="showImage" className="cursor-pointer">
                        Show Hero Image
                      </Label>
                      <Switch
                        id="showImage"
                        checked={localConfig.heroSection.showImage}
                        onCheckedChange={(checked: boolean) =>
                          handleLocalUpdate({
                            heroSection: {
                              ...localConfig.heroSection,
                              showImage: checked,
                            },
                          })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="imageUpload">Upload New Hero Image</Label>
                      <div className="space-y-2">
                        <Input
                          id="imageUpload"
                          type="file"
                          accept="image/*"
                          disabled={isUploading}
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleImageUpload(file);
                          }}
                          className="file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium hover:file:cursor-pointer"
                        />
                        {isUploading && (
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <LoadingSpinner className="w-4 h-4" />
                            <span>Uploading image...</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="imageUrl">Hero Image URL</Label>
                      <Input
                        id="imageUrl"
                        value={localConfig.heroSection.imageUrl}
                        onChange={(e) =>
                          handleLocalUpdate({
                            heroSection: {
                              ...localConfig.heroSection,
                              imageUrl: e.target.value,
                            },
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="imageAlt">Image Alt Text</Label>
                      <Input
                        id="imageAlt"
                        value={localConfig.heroSection.imageAlt}
                        onChange={(e) =>
                          handleLocalUpdate({
                            heroSection: {
                              ...localConfig.heroSection,
                              imageAlt: e.target.value,
                            },
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Social Links</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="facebook">Facebook URL</Label>
                    <Input
                      id="facebook"
                      value={localConfig.socialLinks.facebook}
                      onChange={(e) =>
                        handleLocalUpdate({
                          socialLinks: {
                            ...localConfig.socialLinks,
                            facebook: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="twitter">Twitter URL</Label>
                    <Input
                      id="twitter"
                      value={localConfig.socialLinks.twitter}
                      onChange={(e) =>
                        handleLocalUpdate({
                          socialLinks: {
                            ...localConfig.socialLinks,
                            twitter: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="instagram">Instagram URL</Label>
                    <Input
                      id="instagram"
                      value={localConfig.socialLinks.instagram}
                      onChange={(e) =>
                        handleLocalUpdate({
                          socialLinks: {
                            ...localConfig.socialLinks,
                            instagram: e.target.value,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </div>
      </Tabs>
    </div>
  );
}
