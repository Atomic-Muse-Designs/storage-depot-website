type ConversionParams = {
  send_to: string;
  value?: number;
  currency?: string;
  event_callback?: () => void;
  event_timeout?: number;
};
type Gtag = (command: "event", name: "conversion", params: ConversionParams) => void;
type TrackingWindow = Window & {
  dataLayer?: unknown[];
  gtag?: Gtag;
};

/** Use the already configured GTM Google Ads destination; never load another tag. */
export function sendConversion(params: ConversionParams) {
  const tracking = window as TrackingWindow;
  tracking.dataLayer ??= [];
  tracking.gtag ??= function () {
    // Google processes the standard gtag Arguments format from the shared layer.
    tracking.dataLayer!.push(arguments);
  };
  tracking.gtag("event", "conversion", params);
}
