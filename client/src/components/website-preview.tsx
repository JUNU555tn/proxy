import { ArrowLeft, RotateCcw, ExternalLink, Lock, Monitor } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ProxyResponse } from "@shared/schema";

interface WebsitePreviewProps {
  result: ProxyResponse;
  onGoBack: () => void;
  onRefresh: () => void;
}

export default function WebsitePreview({ result, onGoBack, onRefresh }: WebsitePreviewProps) {
  const handleOpenInNewTab = () => {
    window.open(result.url, '_blank');
  };

  const handleOpenProxied = () => {
    const proxyUrl = `/proxy-navigate?url=${encodeURIComponent(result.url)}`;
    window.open(proxyUrl, '_blank');
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      <div className="border-b border-gray-200 p-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={onGoBack}
            className="p-2 hover:bg-gray-100"
          >
            <ArrowLeft className="w-4 h-4 text-gray-600" />
          </Button>
          <div className="flex items-center space-x-2 bg-gray-50 rounded-lg px-3 py-2 flex-1 max-w-md">
            <Lock className="w-4 h-4 text-success" />
            <span className="text-sm font-mono text-gray-700 truncate">
              {result.url}
            </span>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={onRefresh}
            className="p-2 hover:bg-gray-100"
            title="Refresh"
          >
            <RotateCcw className="w-4 h-4 text-gray-600" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleOpenProxied}
            className="p-2 hover:bg-gray-100"
            title="Open in full proxy mode"
          >
            <Monitor className="w-4 h-4 text-gray-600" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleOpenInNewTab}
            className="p-2 hover:bg-gray-100"
            title="Open original website"
          >
            <ExternalLink className="w-4 h-4 text-gray-600" />
          </Button>
        </div>
      </div>
      
      <div className="relative">
        <div className="p-6 text-center">
          <div className="max-w-md mx-auto">
            <div className="w-16 h-16 bg-primary bg-opacity-10 rounded-full flex items-center justify-center mx-auto mb-4">
              <Monitor className="w-8 h-8 text-primary" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Website Ready</h3>
            <p className="text-gray-600 text-sm mb-6">
              Your website has been processed and is ready to browse. All ads have been blocked and links are secured through our proxy.
            </p>
            <div className="space-y-3">
              <Button 
                onClick={handleOpenProxied}
                className="w-full bg-primary hover:bg-blue-700"
              >
                <Monitor className="w-4 h-4 mr-2" />
                Browse with Full Proxy Protection
              </Button>
              <Button 
                onClick={handleOpenInNewTab}
                variant="outline"
                className="w-full"
              >
                <ExternalLink className="w-4 h-4 mr-2" />
                Open Original Website
              </Button>
            </div>
            <div className="mt-4 p-3 bg-success bg-opacity-10 rounded-lg">
              <div className="text-sm text-success">
                ✓ {result.blockedAdsCount} ads and trackers blocked
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
