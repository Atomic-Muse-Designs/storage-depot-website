type ConversionParams = {
  send_to: string;
  value?: number;
  currency?: string;
  event_callback?: () => void;
  event_timeout?: number;
};
type PhoneConfig = {
  phone_conversion_number: string;
  phone_conversion_callback: (formattedNumber: string, mobileNumber: string) => void;
};
type Gtag = (...command:
  | ["event", "conversion", ConversionParams]
  | ["config", string, PhoneConfig]
) => void;
type TrackingWindow = Window & {
  dataLayer?: unknown[];
  gtag?: Gtag;
};

/** Use the already configured GTM Google Ads destination; never load another tag. */
function getGtag() {
  const tracking = window as TrackingWindow;
  tracking.dataLayer ??= [];
  tracking.gtag ??= function () {
    // Google processes the standard gtag Arguments format from the shared layer.
    tracking.dataLayer!.push(arguments);
  };
  return tracking.gtag.bind(tracking);
}

export function sendConversion(params: ConversionParams) {
  getGtag()("event", "conversion", params);
}

export function configureWebsiteCalls(destination: string, params: PhoneConfig) {
  getGtag()("config", destination, params);
}
