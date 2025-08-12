import { Satellite, Shield, AlertTriangle } from "lucide-react";

interface StatusSectionProps {
  proxyServer: string;
  blockedAdsCount: number;
  adBlockEnabled: boolean;
}

export default function StatusSection({ 
  proxyServer, 
  blockedAdsCount, 
  adBlockEnabled 
}: StatusSectionProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
      <div className="flex items-center space-x-3 mb-4">
        <div className="w-8 h-8 bg-primary bg-opacity-10 rounded-full flex items-center justify-center">
          <Satellite className="text-primary w-4 h-4" />
        </div>
        <h3 className="text-lg font-semibold text-gray-900">Connection Status</h3>
      </div>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-success rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-gray-900">Proxy Server</span>
          </div>
          <span className="text-sm text-success font-mono">{proxyServer}</span>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-success rounded-full"></div>
            <span className="text-sm font-medium text-gray-900">Ad Blocker</span>
          </div>
          <span className="text-sm text-success">
            {adBlockEnabled ? "Active" : "Disabled"}
          </span>
        </div>
        
        <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center space-x-3">
            <div className="w-2 h-2 bg-warning rounded-full"></div>
            <span className="text-sm font-medium text-gray-900">Blocked Ads</span>
          </div>
          <span className="text-sm text-warning font-mono">{blockedAdsCount}</span>
        </div>
      </div>
    </div>
  );
}
