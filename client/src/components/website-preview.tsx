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
    const proxyUrl = `/api/navigate?url=${encodeURIComponent(result.url)}`;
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
        <div className="flex items-center justify-between p-4 bg-gray-50 border-b">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-primary bg-opacity-10 rounded-full flex items-center justify-center">
              <Monitor className="w-4 h-4 text-primary" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-gray-900">Website Processed</h3>
              <p className="text-xs text-gray-600">{result.blockedAdsCount} ads blocked</p>
            </div>
          </div>
          <div className="space-x-2">
            <Button 
              onClick={handleOpenProxied}
              size="sm"
              className="bg-primary hover:bg-blue-700"
            >
              <Monitor className="w-4 h-4 mr-1" />
              Browse Safely
            </Button>
          </div>
        </div>
        
        <div className="relative bg-white" style={{ height: '500px' }}>
          <iframe
            src={`/api/navigate?url=${encodeURIComponent(result.url)}`}
            className="w-full h-full border-0"
            title={result.title || 'Website Preview'}
            sandbox="allow-same-origin allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-top-navigation"
          />
        </div>
        
        <div className="p-3 bg-gray-50 border-t text-center">
          <p className="text-xs text-gray-600">
            Click any link in the preview above to browse with full ad-blocking protection.
          </p>
        </div>
      </div>
    </div>
  );
}
