"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Save } from "lucide-react";
import { toast } from "sonner";
import type { SchoolInfo } from "@/lib/data/public";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/form-controls";
import { FileUploadField } from "@/components/admin/file-upload-field";
import { updateSchoolInfoAction } from "@/server/actions/admin";

export function SchoolInfoManager({ initialInfo }: { initialInfo: SchoolInfo }) {
  const router = useRouter();
  const [mission, setMission] = useState(initialInfo.mission ?? "");
  const [vision, setVision] = useState(initialInfo.vision ?? "");
  const [history, setHistory] = useState(initialInfo.history ?? "");
  const [coreValuesText, setCoreValuesText] = useState((initialInfo.core_values ?? []).join("\n"));
  const [headteacherName, setHeadteacherName] = useState(initialInfo.headteacher_name ?? "");
  const [headteacherTitle, setHeadteacherTitle] = useState(initialInfo.headteacher_title ?? "Headteacher");
  const [headteacherMessage, setHeadteacherMessage] = useState(initialInfo.headteacher_message ?? "");
  const [headteacherPhoto, setHeadteacherPhoto] = useState(initialInfo.headteacher_photo ?? "");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateSchoolInfoAction({
        mission: mission.trim(),
        vision: vision.trim(),
        history: history.trim(),
        core_values: coreValuesText
          .split("\n")
          .map((v) => v.trim())
          .filter(Boolean),
        headteacher_name: headteacherName.trim(),
        headteacher_title: headteacherTitle.trim(),
        headteacher_message: headteacherMessage.trim(),
        headteacher_photo: headteacherPhoto.trim(),
      });
      if (!res.ok) {
        toast.error(res.error);
        return;
      }
      toast.success("School information saved");
      router.refresh();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl">School Information</h1>
        <p className="mt-1 text-sm text-muted">
          Update official mission, vision, history, core values, and the Headteacher&apos;s welcome message.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-[var(--radius-card)] border border-line bg-white p-6 shadow-[var(--shadow-soft)]"
      >
        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Mission Statement</label>
            <Textarea value={mission} onChange={(e) => setMission(e.target.value)} className="min-h-28" />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Vision Statement</label>
            <Textarea value={vision} onChange={(e) => setVision(e.target.value)} className="min-h-28" />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-primary">School History</label>
          <Textarea value={history} onChange={(e) => setHistory(e.target.value)} className="min-h-36" />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-semibold text-primary">Core Values (one per line)</label>
          <Textarea
            value={coreValuesText}
            onChange={(e) => setCoreValuesText(e.target.value)}
            placeholder={"Integrity\nExcellence\nCompassion\nCuriosity"}
            className="min-h-28"
          />
        </div>

        <div className="border-t border-line pt-6 space-y-4">
          <h2 className="text-lg">Headteacher Welcome</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Headteacher Name</label>
              <Input value={headteacherName} onChange={(e) => setHeadteacherName(e.target.value)} className="min-h-11" />
            </div>
            <div>
              <label className="mb-1.5 block text-sm font-semibold text-primary">Title</label>
              <Input value={headteacherTitle} onChange={(e) => setHeadteacherTitle(e.target.value)} className="min-h-11" />
            </div>
          </div>
          <FileUploadField
            label="Headteacher Portrait"
            value={headteacherPhoto}
            onChange={setHeadteacherPhoto}
            onUploaded={async (url) => {
              setHeadteacherPhoto(url);
              const res = await updateSchoolInfoAction({
                mission: mission.trim(),
                vision: vision.trim(),
                history: history.trim(),
                core_values: coreValuesText.split("\n").map((v) => v.trim()).filter(Boolean),
                headteacher_name: headteacherName.trim(),
                headteacher_title: headteacherTitle.trim(),
                headteacher_message: headteacherMessage.trim(),
                headteacher_photo: url.trim(),
              });
              if (!res.ok) toast.error(res.error);
              else {
                toast.success("Headteacher portrait uploaded & saved");
                router.refresh();
              }
            }}
            folder="staff"
            accept="image/*"
          />
          <div>
            <label className="mb-1.5 block text-sm font-semibold text-primary">Welcome Message / Quote</label>
            <Textarea value={headteacherMessage} onChange={(e) => setHeadteacherMessage(e.target.value)} className="min-h-28" />
          </div>
        </div>

        <div className="flex justify-end">
          <Button type="submit" variant="gold" disabled={saving}>
            <Save className="size-4" /> {saving ? "Saving…" : "Save School Info"}
          </Button>
        </div>
      </form>
    </div>
  );
}
