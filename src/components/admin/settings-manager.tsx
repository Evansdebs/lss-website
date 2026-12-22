"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import type { SchoolStat, WebsiteSettings } from "@/lib/data/public";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/form-controls";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { updateWebsiteSettingsAction } from "@/server/actions/admin";

export function SettingsManager({ initialSettings }: { initialSettings: WebsiteSettings }) {
  const router = useRouter();
  const [schoolName, setSchoolName] = useState(initialSettings.school_name);
  const [tagline, setTagline] = useState(initialSettings.tagline);
  const [logoUrl, setLogoUrl] = useState(initialSettings.logo_url ?? "");
  const [address, setAddress] = useState(initialSettings.address);
  const [phone, setPhone] = useState(initialSettings.phone);
  const [email, setEmail] = useState(initialSettings.email);
  const [whatsapp, setWhatsapp] = useState(initialSettings.whatsapp);
  const [officeHours, setOfficeHours] = useState(initialSettings.office_hours);
  const [mapEmbedUrl, setMapEmbedUrl] = useState(initialSettings.map_embed_url);

  const [facebook, setFacebook] = useState(initialSettings.socials?.facebook ?? "");
  const [instagram, setInstagram] = useState(initialSettings.socials?.instagram ?? "");
  const [x, setX] = useState(initialSettings.socials?.x ?? "");
  const [youtube, setYoutube] = useState(initialSettings.socials?.youtube ?? "");

  const [stats, setStats] = useState<SchoolStat[]>(initialSettings.stats ?? []);
  const [saving, setSaving] = useState(false);

  const addStat = () => setStats((prev) => [...prev, { label: "", value: 0, suffix: "+" }]);
  const updateStat = (idx: number, patch: Partial<SchoolStat>) =>
    setStats((prev) => prev.map((s, i) => (i === idx ? { ...s, ...patch } : s)));
  const removeStat = (idx: number) => setStats((prev) => prev.filter((_, i) => i !== idx));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateWebsiteSettingsAction({
        school_name: schoolName,
        tagline,
        logo_url: logoUrl,
        address,
        phone,
        email,
        whatsapp,
        office_hours: officeHours,
        map_embed_url: mapEmbedUrl,
        socials: { facebook, instagram, x, youtube },
        stats: stats.filter((s) => s.label.trim()),
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("Website settings saved");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl">Website Settings</h1>
        <p className="mt-1 text-sm text-muted">
          Configure official contact details, WhatsApp link, map embed, social links, and homepage counters.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">School Name *</label>
            <Input value={schoolName} onChange={(e) => setSchoolName(e.target.value)} required className="min-h-11" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Tagline</label>
            <Input value={tagline} onChange={(e) => setTagline(e.target.value)} className="min-h-11" />
          </div>
          <div className="sm:col-span-2">
            <FileUploadField
              label="School Logo"
              value={logoUrl}
              onChange={setLogoUrl}
              onUploaded={async (url) => {
                setLogoUrl(url);
                const res = await updateWebsiteSettingsAction({
                  school_name: schoolName,
                  tagline,
                  logo_url: url,
                  address,
                  phone,
                  email,
                  whatsapp,
                  office_hours: officeHours,
                  map_embed_url: mapEmbedUrl,
                  socials: { facebook, instagram, x, youtube },
                  stats: stats.filter((s) => s.label.trim()),
                });
                if (!res.ok) toast.error(res.error);
                else {
                  toast.success("School logo uploaded & saved");
                  router.refresh();
                }
              }}
              folder="branding"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Address</label>
            <Input value={address} onChange={(e) => setAddress(e.target.value)} className="min-h-11" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Office Hours</label>
            <Input value={officeHours} onChange={(e) => setOfficeHours(e.target.value)} className="min-h-11" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Phone</label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} className="min-h-11" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Email</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-11" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">WhatsApp Number</label>
            <Input value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} placeholder="+233245688984" className="min-h-11" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Map Embed URL</label>
            <Input value={mapEmbedUrl} onChange={(e) => setMapEmbedUrl(e.target.value)} className="min-h-11" />
          </div>
        </div>

        <div className="border-t border-line pt-6 space-y-4">
          <h2 className="text-lg">Social Links</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Facebook URL</label>
              <Input value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="https://facebook.com/..." className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Instagram URL</label>
              <Input value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="https://instagram.com/..." className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">X (Twitter) URL</label>
              <Input value={x} onChange={(e) => setX(e.target.value)} placeholder="https://x.com/..." className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">YouTube URL</label>
              <Input value={youtube} onChange={(e) => setYoutube(e.target.value)} placeholder="https://youtube.com/..." className="min-h-11" />
            </div>
          </div>
        </div>

        <div className="border-t border-line pt-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg">Homepage Statistics</h2>
            <Button type="button" variant="outline" size="sm" onClick={addStat}>
              <Plus className="size-4" /> Add Stat
            </Button>
          </div>
          {stats.length === 0 ? (
            <p className="text-sm text-muted">No stats configured yet. Add official figures to display on the homepage.</p>
          ) : (
            <div className="space-y-2">
              {stats.map((s, i) => (
                <div key={i} className="grid grid-cols-12 gap-2">
                  <Input
                    value={s.label}
                    onChange={(e) => updateStat(i, { label: e.target.value })}
                    placeholder="Label (e.g. Students)"
                    className="col-span-6 min-h-10"
                  />
                  <Input
                    type="number"
                    value={s.value}
                    onChange={(e) => updateStat(i, { value: Number(e.target.value) || 0 })}
                    placeholder="Value"
                    className="col-span-3 min-h-10"
                  />
                  <Input
                    value={s.suffix ?? ""}
                    onChange={(e) => updateStat(i, { suffix: e.target.value })}
                    placeholder="+"
                    className="col-span-2 min-h-10"
                  />
                  <button
                    type="button"
                    onClick={() => removeStat(i)}
                    className="col-span-1 grid place-items-center rounded-lg text-muted hover:bg-red-50 hover:text-red-600"
                    aria-label="Remove stat"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="gold" disabled={saving}>
            <Save className="size-4" /> {saving ? "Saving…" : "Save Settings"}
          </Button>
        </div>
      </form>
    </div>
  );
}
