import { useState } from "react";
import { Globe, ArrowRight, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { ProxyResponse, ProxySettings } from "@shared/schema";

interface UrlInputFormProps {
  settings: ProxySettings;
  onProxyResult: (result: ProxyResponse) => void;
  onLoadingChange: (loading: boolean) => void;
  isLoading: boolean;
}

const QUICK_URLS = [
  { name: "GitHub", url: "https://github.com" },
  { name: "Reddit", url: "https://reddit.com" },
  { name: "Twitter", url: "https://twitter.com" },
  { name: "YouTube", url: "https://youtube.com" }
];

export default function UrlInputForm({ 
  settings, 
  onProxyResult, 
  onLoadingChange, 
  isLoading 
}: UrlInputFormProps) {
  const [url, setUrl] = useState("");
  const { toast } = useToast();

  const proxyMutation = useMutation({
    mutationFn: async (proxyData: any) => {
      const response = await fetch("/api/proxy", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(proxyData),
      });
      return response.json();
    },
    onSuccess: (data: ProxyResponse) => {
      if (data.success) {
        onProxyResult(data);
        toast({
          title: "Success",
          description: "Website loaded successfully!",
        });
      } else {
        throw new Error(data.error || "Failed to load website");
      }
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to load website. Please try again.",
        variant: "destructive",
      });
    },
    onMutate: () => {
      onLoadingChange(true);
    },
    onSettled: () => {
      onLoadingChange(false);
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!url.trim()) {
      toast({
        title: "Error",
        description: "Please enter a URL",
        variant: "destructive",
      });
      return;
    }

    try {
      new URL(url);
    } catch {
      toast({
        title: "Error", 
        description: "Please enter a valid URL",
        variant: "destructive",
      });
      return;
    }

    proxyMutation.mutate({
      url: url.trim(),
      adBlockEnabled: settings.adBlockEnabled,
      javascriptEnabled: settings.javascriptEnabled,
      userAgent: settings.userAgent,
      proxyRegion: settings.proxyRegion,
      baseUrl: window.location.origin
    });
  };

  const handleQuickUrl = (quickUrl: string) => {
    setUrl(quickUrl);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
      <div className="text-center mb-6">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          Browse Any Website Ad-Free
        </h2>
        <p className="text-gray-600">
          Enter a URL below to access websites through our secure proxy with automatic ad blocking
        </p>
      </div>
      
      <form className="max-w-2xl mx-auto" onSubmit={handleSubmit}>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1 relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Globe className="h-5 w-5 text-gray-400" />
            </div>
            <Input 
              type="url"
              placeholder="https://example.com"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="pl-10 pr-4 py-3 font-mono"
              disabled={isLoading}
              required
            />
          </div>
          <Button 
            type="submit"
            disabled={isLoading}
            className="px-6 py-3 bg-primary hover:bg-blue-700 min-w-[120px]"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Loading...
              </>
            ) : (
              <>
                <ArrowRight className="w-4 h-4 mr-2" />
                Browse
              </>
            )}
          </Button>
        </div>
      </form>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {QUICK_URLS.map((item) => (
          <Button
            key={item.name}
            variant="outline"
            size="sm"
            onClick={() => handleQuickUrl(item.url)}
            disabled={isLoading}
            className="px-3 py-1.5 text-sm rounded-full"
          >
            {item.name}
          </Button>
        ))}
      </div>
    </div>
  );
}
