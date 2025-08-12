import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { ProxySettings } from "@shared/schema";

interface SettingsPanelProps {
  isOpen: boolean;
  onClose: () => void;
  settings: ProxySettings;
  onSettingsChange: (settings: ProxySettings) => void;
}

export default function SettingsPanel({ 
  isOpen, 
  onClose, 
  settings, 
  onSettingsChange 
}: SettingsPanelProps) {
  const updateSetting = (key: keyof ProxySettings, value: any) => {
    onSettingsChange({ ...settings, [key]: value });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50" onClick={onClose}>
      <div 
        className="fixed right-0 top-0 h-full w-80 bg-white shadow-xl transform transition-transform duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Proxy Settings</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="p-2 hover:bg-gray-100"
            >
              <X className="w-4 h-4 text-gray-600" />
            </Button>
          </div>
        </div>
        
        <div className="p-6 space-y-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-gray-900">
                  Enable Ad Blocking
                </Label>
                <p className="text-xs text-gray-500 mt-1">
                  Automatically block advertisements and trackers
                </p>
              </div>
              <Switch
                checked={settings.adBlockEnabled}
                onCheckedChange={(checked) => updateSetting('adBlockEnabled', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-gray-900">
                  Enable JavaScript
                </Label>
                <p className="text-xs text-gray-500 mt-1">
                  Allow JavaScript execution on proxied sites
                </p>
              </div>
              <Switch
                checked={settings.javascriptEnabled}
                onCheckedChange={(checked) => updateSetting('javascriptEnabled', checked)}
              />
            </div>
            
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-medium text-gray-900">
                  Auto-select Proxy
                </Label>
                <p className="text-xs text-gray-500 mt-1">
                  Automatically choose fastest available proxy server
                </p>
              </div>
              <Switch
                checked={settings.autoProxy}
                onCheckedChange={(checked) => updateSetting('autoProxy', checked)}
              />
            </div>
          </div>
          
          <hr className="border-gray-200" />
          
          <div className="space-y-4">
            <div>
              <Label className="block text-sm font-medium text-gray-900 mb-2">
                Proxy Server Region
              </Label>
              <Select 
                value={settings.proxyRegion}
                onValueChange={(value) => updateSetting('proxyRegion', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto-select</SelectItem>
                  <SelectItem value="us-east">US East</SelectItem>
                  <SelectItem value="us-west">US West</SelectItem>
                  <SelectItem value="eu-west">EU West</SelectItem>
                  <SelectItem value="asia-pacific">Asia Pacific</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label className="block text-sm font-medium text-gray-900 mb-2">
                User Agent
              </Label>
              <Select
                value={settings.userAgent}
                onValueChange={(value) => updateSetting('userAgent', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="chrome">Chrome (Latest)</SelectItem>
                  <SelectItem value="firefox">Firefox (Latest)</SelectItem>
                  <SelectItem value="safari">Safari (Latest)</SelectItem>
                  <SelectItem value="mobile">Mobile Browser</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
