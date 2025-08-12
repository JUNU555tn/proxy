import { ShieldCheck, Zap, Ban } from "lucide-react";

const features = [
  {
    icon: Ban,
    title: "Ad Blocking",
    description: "Automatically removes advertisements, pop-ups, and tracking scripts for a cleaner browsing experience.",
    bgColor: "bg-primary"
  },
  {
    icon: ShieldCheck,
    title: "Secure Proxy",
    description: "Browse through encrypted proxy servers to protect your privacy and bypass geographic restrictions.",
    bgColor: "bg-success"
  },
  {
    icon: Zap,
    title: "Fast Loading",
    description: "Optimized content delivery with compressed assets and efficient caching for faster page loads.",
    bgColor: "bg-warning"
  }
];

export default function FeaturesSection() {
  return (
    <div className="grid md:grid-cols-3 gap-6 mt-8">
      {features.map((feature, index) => (
        <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className={`w-12 h-12 ${feature.bgColor} bg-opacity-10 rounded-xl flex items-center justify-center mb-4`}>
            <feature.icon className={`w-6 h-6 ${
              feature.bgColor === 'bg-primary' ? 'text-primary' :
              feature.bgColor === 'bg-success' ? 'text-success' :
              'text-warning'
            }`} />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {feature.title}
          </h3>
          <p className="text-gray-600 text-sm">
            {feature.description}
          </p>
        </div>
      ))}
    </div>
  );
}
