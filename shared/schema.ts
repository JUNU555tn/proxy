import { z } from "zod";

export const proxyRequestSchema = z.object({
  url: z.string().url("Please enter a valid URL"),
  adBlockEnabled: z.boolean().default(true),
  javascriptEnabled: z.boolean().default(true),
  userAgent: z.string().default("chrome"),
  proxyRegion: z.string().default("auto"),
  baseUrl: z.string().optional(),
});

export const proxyResponseSchema = z.object({
  content: z.string(),
  url: z.string(),
  title: z.string().optional(),
  blockedAdsCount: z.number().default(0),
  proxyServer: z.string(),
  success: z.boolean(),
  error: z.string().optional(),
});

export const proxySettingsSchema = z.object({
  adBlockEnabled: z.boolean(),
  javascriptEnabled: z.boolean(),
  autoProxy: z.boolean(),
  proxyRegion: z.string(),
  userAgent: z.string(),
});

export type ProxyRequest = z.infer<typeof proxyRequestSchema>;
export type ProxyResponse = z.infer<typeof proxyResponseSchema>;
export type ProxySettings = z.infer<typeof proxySettingsSchema>;
