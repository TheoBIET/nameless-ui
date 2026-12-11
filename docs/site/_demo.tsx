// The home's live demo: the specimen re-themes in place, and the readout reports the tokens it resolved.
import {
  Badge,
  Button,
  Checkbox,
  Dialog,
  DialogBody,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  Field,
  FieldDescription,
  FieldLabel,
  Input,
  Switch,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@getnothing/ui';
import { useEffect, useState } from 'react';

import '../../dist/themes/neutral.css';
import '../../dist/themes/neo-brutalist.css';
import '../../dist/themes/editorial.css';
import './_demo.css';

const THEMES = ['site', 'neutral', 'editorial', 'neo-brutalist'] as const;
type Theme = (typeof THEMES)[number];

/** `rgb(14, 90, 133)` → `#0e5a85`; anything else as is. */
function hex(color: string): string {
  const channels = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(color);
  if (!channels) return color;
  return `#${channels
    .slice(1, 4)
    .map((value) => Number(value).toString(16).padStart(2, '0'))
    .join('')}`;
}

export default function Demo() {
  const [theme, setTheme] = useState<Theme>('site');
  const [dark, setDark] = useState(false);
  const [primary, setPrimary] = useState('');
  const [radius, setRadius] = useState('');
  // The active theme's specimen: the dialog portals into it and the readout reads from it.
  const [specimen, setSpecimen] = useState<HTMLDivElement | null>(null);

  // Start in the page's own mode; the switch takes over from there.
  useEffect(() => {
    const mode = document.documentElement.getAttribute('data-nt-mode');
    setDark(mode === 'dark' || (mode !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches));
  }, []);

  // Read back what the theme resolved to, after the browser applied it.
  useEffect(() => {
    const save = specimen?.querySelector('.ui-demo-save');
    if (!save) return;
    const style = getComputedStyle(save);
    setPrimary(hex(style.backgroundColor));
    setRadius(style.borderTopLeftRadius);
  }, [specimen, dark]);

  return (
    <Tabs
      className="ui-demo"
      value={theme}
      onValueChange={(value) => setTheme(value as Theme)}
      variant="pills"
      size="sm"
    >
      <div className="ui-demo-controls">
        <div data-nd-part="1">
          <TabsList aria-label="Theme">
            {THEMES.map((name) => (
              <TabsTrigger key={name} value={name}>
                {name}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>
        <div data-nd-part="2" className="ui-demo-mode">
          <Switch id="ui-demo-dark" checked={dark} onCheckedChange={setDark} size="sm" />
          <label htmlFor="ui-demo-dark">Dark</label>
        </div>
      </div>

      {THEMES.map((name) => (
        <TabsContent key={name} value={name}>
          <div
            ref={name === theme ? setSpecimen : undefined}
            className="ui-demo-specimen"
            data-nd-part="3"
            data-nt-theme={name}
            data-nt-mode={dark ? 'dark' : 'light'}
          >
            <div className="ui-demo-form">
              <Field>
                <FieldLabel>Project name</FieldLabel>
                <Input defaultValue="getnothing" />
                <FieldDescription>Shown in the header of every page.</FieldDescription>
              </Field>
              <div className="ui-demo-row">
                <Checkbox id="ui-demo-llms" defaultChecked />
                <label htmlFor="ui-demo-llms">Publish llms.txt</label>
                <Badge tone="success" variant="soft" size="sm">
                  ready
                </Badge>
              </div>
            </div>
            <div className="ui-demo-actions">
              <Dialog>
                <div data-nd-part="4">
                  <DialogTrigger asChild>
                    <Button variant="outline" tone="neutral">
                      Preview
                    </Button>
                  </DialogTrigger>
                </div>
                <DialogContent container={specimen} size="sm">
                  <DialogHeader>
                    <DialogTitle>Publish getnothing?</DialogTitle>
                    <DialogDescription>Focus stays in this dialog until you close it.</DialogDescription>
                  </DialogHeader>
                  <DialogBody>Escape, the Cancel button or a click outside closes it and returns focus.</DialogBody>
                  <DialogFooter>
                    <DialogClose asChild>
                      <Button variant="ghost" tone="neutral">
                        Cancel
                      </Button>
                    </DialogClose>
                    <DialogClose asChild>
                      <Button>Publish</Button>
                    </DialogClose>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
              <Button className="ui-demo-save">Save</Button>
            </div>
          </div>
        </TabsContent>
      ))}

      <dl className="nd-readout" data-nd-part="5" aria-live="polite">
        <div>
          <dt>Theme</dt>
          <dd>
            {theme} · {dark ? 'dark' : 'light'}
          </dd>
        </div>
        <div>
          <dt>--nt-primary</dt>
          <dd>{primary || '—'}</dd>
        </div>
        <div>
          <dt>--nt-radius-control</dt>
          <dd>{radius || '—'}</dd>
        </div>
      </dl>
    </Tabs>
  );
}
