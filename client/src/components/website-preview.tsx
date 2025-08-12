import { ArrowLeft, RotateCcw, ExternalLink, Lock } from "lucide-react";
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
          >
            <RotateCcw className="w-4 h-4 text-gray-600" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleOpenInNewTab}
            className="p-2 hover:bg-gray-100"
          >
            <ExternalLink className="w-4 h-4 text-gray-600" />
          </Button>
        </div>
      </div>
      
      <div className="relative">
        <div 
          className="min-h-96 bg-white overflow-auto"
          dangerouslySetInnerHTML={{ __html: result.content }}
          style={{ height: '600px' }}
        />
      </div>
    </div>
  );
}
