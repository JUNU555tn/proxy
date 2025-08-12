import { useState } from "react";
import Header from "@/components/header";
import UrlInputForm from "@/components/url-input-form";
import StatusSection from "@/components/status-section";
import WebsitePreview from "@/components/website-preview";
import FeaturesSection from "@/components/features-section";
import SettingsPanel from "@/components/settings-panel";
import type { ProxyResponse, ProxySettings } from "@shared/schema";

export default function ProxyPage() {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [proxyResult, setProxyResult] = useState<ProxyResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [settings, setSettings] = useState<ProxySettings>({
    adBlockEnabled: true,
    javascriptEnabled: true,
    autoProxy: true,
    proxyRegion: "auto",
    userAgent: "chrome"
  });

  const handleProxyResult = (result: ProxyResponse) => {
    setProxyResult(result);
  };

  const handleLoadingChange = (loading: boolean) => {
    setIsLoading(loading);
  };

  const handleGoBack = () => {
    setProxyResult(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header 
        onSettingsClick={() => setIsSettingsOpen(true)}
      />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <UrlInputForm 
          settings={settings}
          onProxyResult={handleProxyResult}
          onLoadingChange={handleLoadingChange}
          isLoading={isLoading}
        />
        
        {proxyResult && (
          <StatusSection 
            proxyServer={proxyResult.proxyServer}
            blockedAdsCount={proxyResult.blockedAdsCount}
            adBlockEnabled={settings.adBlockEnabled}
          />
        )}
        
        {proxyResult && (
          <WebsitePreview 
            result={proxyResult}
            onGoBack={handleGoBack}
            onRefresh={() => {
              // Re-fetch the same URL
              setProxyResult(null);
            }}
          />
        )}
        
        {!proxyResult && <FeaturesSection />}
      </main>
      
      <SettingsPanel 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        settings={settings}
        onSettingsChange={setSettings}
      />
    </div>
  );
}
