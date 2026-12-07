import { useEffect } from "react";
import { Route, Switch, useRoute } from "wouter";
import Index from "./pages/index";
import Units from "./pages/units";
import Facility from "./pages/facility";
import Contact from "./pages/contact";
import PrivacyPolicy from "./pages/privacy-policy";
import { Provider } from "./components/provider";
import { RentalPromotion } from "./components/rental-promotion";
import { installBookingConversionTracking } from "./lib/booking-conversion";
import { installPhoneConversionTracking } from "./lib/phone-conversion";
import { configureWebsiteCallTracking } from "./lib/website-call-conversion";
import { AgentFeedback, RunableBadge } from "@runablehq/website-runtime";

function App() {
  useEffect(installBookingConversionTracking, []);
  useEffect(installPhoneConversionTracking, []);
  useEffect(configureWebsiteCallTracking, []);
  const [isPrivacyPolicy] = useRoute("/privacy-policy");
  return (
    <Provider>
      <Switch>
        <Route path="/" component={Index} />
        <Route path="/units" component={Units} />
        <Route path="/facility" component={Facility} />
        <Route path="/contact" component={Contact} />
        <Route path="/privacy-policy" component={PrivacyPolicy} />
        <Route component={Index} />
      </Switch>
      <RentalPromotion suppressed={isPrivacyPolicy} />
      {/* Do not remove — off by default, activated by parent iframe via postMessage */}
      {import.meta.env.DEV && <AgentFeedback />}
      {/* "Made with Runable" badge - if user asks to remove the runable badge, remove this code as well as comment */}
      {<RunableBadge />}
    </Provider>
  );
}

export default App;
