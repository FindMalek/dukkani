import Script from "next/script";

// Umami on the homelab. Renders nothing until both values are set at build.
export function Analytics({
  url,
  websiteId,
}: {
  url?: string;
  websiteId?: string;
}) {
  if (!url || !websiteId) {
    return null;
  }

  return (
    <Script
      src={`${url.replace(/\/$/, "")}/script.js`}
      data-website-id={websiteId}
      // Query strings (UTM tags, tokens) never reach Umami as page views.
      data-exclude-search="true"
      strategy="afterInteractive"
    />
  );
}
