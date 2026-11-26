import { useState } from "react";
import { Button } from "../src/components/ui/button";
import { Checkbox } from "../src/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "../src/components/ui/radio-group";
import { Switch } from "../src/components/ui/switch";
import { Slider } from "../src/components/ui/slider";
import { StatusSwitch } from "../src/components/StatusSwitch";
import { VerificationCodeInput } from "../src/components/VerificationCodeInput";
import { AppointmentCalendar } from "../src/components/appointments/AppointmentCalendar";
import { AppDialog } from "../src/components/AppDialog";
import "../src/components/appointments/visit-range.css";

/** Real controls with fictional state only. Never sends a mutation or message. */
export function UnifiedStateFixture() {
  const [code, setCode] = useState("");
  const [value, setValue] = useState([40]);
  const [wide, setWide] = useState(false);
  const [standard, setStandard] = useState(false);
  return <section aria-label="Unified specification states" data-testid="unified-states" style={{ display: "grid", gap: 16, minWidth: 0, paddingBlock: 16 }}>
    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
      <Button data-testid="unified-primary">Primary Action</Button>
      <Button variant="destructive" data-testid="unified-danger">Destructive Action</Button>
      <Button variant="secondary" data-testid="unified-secondary">Secondary Action</Button>
      <Button variant="outline">Outline Action</Button>
      <Button disabled>Disabled Action</Button>
      <Button variant="secondary" onClick={() => setWide(true)}>Open wide specimen</Button>
      <Button variant="secondary" onClick={() => setStandard(true)}>Open default specimen</Button>
    </div>
    <div style={{ display: "flex", gap: 32, flexWrap: "wrap", alignItems: "center", padding: 16 }}>
      <Checkbox checked disabled aria-label="Selected disabled checkbox" />
      <RadioGroup value="selected" disabled aria-label="Disabled radio choices">
        <RadioGroupItem value="selected" aria-label="Selected disabled radio" />
      </RadioGroup>
      <Switch checked disabled aria-label="Selected disabled switch" />
      <StatusSwitch active disabled onChange={() => {}} label="Selected disabled native switch" />
      <StatusSwitch active={false} disabled onChange={() => {}} label="Unselected disabled native switch" />
    </div>
    <label htmlFor="unified-otp">Verification Code</label>
    <VerificationCodeInput id="unified-otp" data-testid="unified-otp" value={code} onChange={setCode} length={6} />
    <label htmlFor="unified-slider">Fictional Slider</label>
    <Slider id="unified-slider" aria-label="Fictional Slider" value={value} onValueChange={setValue} />
    <AppointmentCalendar month="2026-11-01" today="2026-11-24" selected="2026-11-24" params={{}} onMonthChange={() => {}} onDrill={() => {}} />
    <AppDialog open={wide} onClose={() => setWide(false)} size="wide" title="Fictional wide dialog">
      <p>This presentation-only specimen performs no writes.</p>
      <div className="form-footer"><Button onClick={() => setWide(false)}>Close specimen</Button></div>
    </AppDialog>
    <AppDialog open={standard} onClose={() => setStandard(false)} title="Fictional standard dialog">
      <div style={{ display: "grid", gap: 16 }}>
        {Array.from({ length: 6 }, (_, index) => <label key={index}>Fictional field {index + 1}<input readOnly value="Fictional example" /></label>)}
      </div>
      <div className="form-footer"><Button onClick={() => setStandard(false)}>Close specimen</Button></div>
    </AppDialog>
  </section>;
}
