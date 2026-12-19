import type { Profile } from "@/lib/types";

interface HomeProfileFormProps {
  profile: Profile;
  onChange: (profile: Partial<Profile>) => void;
}

export function HomeProfileForm({ profile, onChange }: HomeProfileFormProps) {
  return (
    <section className="card">
      <h2 className="mb-4 text-lg font-medium">Whose year is it?</h2>
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label" htmlFor="subject">
              It belongs to
            </label>
            <select
              id="subject"
              className="field"
              value={profile.subject}
              onChange={(event) => onChange({ subject: event.target.value as Profile["subject"] })}
            >
              <option value="person">Me</option>
              <option value="team">My team</option>
            </select>
          </div>
          <div>
            <label className="label" htmlFor="year">
              Year to review
            </label>
            <input
              id="year"
              type="number"
              min={1970}
              max={2100}
              className="field"
              value={profile.year}
              onChange={(event) => onChange({ year: event.target.valueAsNumber || profile.year })}
            />
          </div>
        </div>
        <div>
          <label className="label" htmlFor="name">
            Name (optional)
          </label>
          <input
            id="name"
            className="field"
            maxLength={60}
            value={profile.name}
            onChange={(event) => onChange({ name: event.target.value })}
          />
        </div>
      </div>
    </section>
  );
}
