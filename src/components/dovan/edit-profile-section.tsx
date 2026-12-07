"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ArrowLeft, Camera, Check, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useDemo } from "@/lib/dovan/store";

type EditErrors = Partial<
  Record<"name" | "username" | "email" | "phone", string>
>;

const GENDER_OPTIONS = ["Prefer not to say", "Male", "Female", "Non-binary"] as const;
const CITIES = ["Kathmandu", "Lalitpur", "Bhaktapur", "Pokhara"] as const;

export function EditProfileSection() {
  const router = useRouter();
  const { profile, setProfile, location, setLocation } = useDemo();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(profile.name);
  const [username, setUsername] = useState(
    profile.username ?? profile.name.toLowerCase().replace(/\s+/g, "."),
  );
  const [gender, setGender] = useState(profile.gender ?? "Prefer not to say");
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [city, setCity] = useState(location);
  const [avatarUrl, setAvatarUrl] = useState<string | undefined>(profile.avatarUrl);
  const [errors, setErrors] = useState<EditErrors>({});

  const initials =
    name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "DV";

  const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    const nextErrors: EditErrors = {};
    const trimmedName = name.trim();
    const trimmedUsername = username.trim().replace(/^@+/, "");
    const trimmedEmail = email.trim();
    const cleanPhone = phone.replace(/[\s-]+/g, "");

    if (trimmedName.length < 2) {
      nextErrors.name = "Full name must be at least 2 characters.";
    }
    if (!/^[a-zA-Z0-9._]{3,30}$/.test(trimmedUsername)) {
      nextErrors.username =
        "Username must be 3–30 characters (letters, numbers, dots, or underscores).";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (!/^\d{10}$/.test(cleanPhone)) {
      nextErrors.phone = "Enter a valid 10-digit phone number.";
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }

    setProfile({
      name: trimmedName,
      username: trimmedUsername,
      gender,
      email: trimmedEmail,
      phone: cleanPhone,
      ...(avatarUrl ? { avatarUrl } : {}),
    });
    setLocation(city);
    router.push("/account/personal-info");
  };

  return (
    <div className="max-w-2xl space-y-6 pb-8">
      <div className="flex items-center justify-between gap-3 pb-4 border-b border-border">
        <Link
          href="/account/personal-info"
          className="inline-flex items-center gap-2 text-xs font-semibold text-foreground hover:text-primary transition-colors"
        >
          <ArrowLeft size={15} />
          Back to Personal Information
        </Link>
      </div>

      <form className="space-y-6" noValidate onSubmit={handleSubmit}>
        {/* Profile Picture */}
        <div className="rounded-xl border border-border bg-white p-4 sm:p-5 flex flex-wrap items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={name || "Profile picture"}
              className="w-16 h-16 rounded-full object-cover border border-border shrink-0"
            />
          ) : (
            <span className="w-16 h-16 rounded-full bg-secondary text-primary grid place-items-center text-xl font-bold shrink-0">
              {initials}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-bold text-foreground">Profile photo</p>
            <p className="text-xs text-muted-foreground mt-0.5">
              Upload a photo for your Dovan profile.
            </p>
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoChange}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Camera size={14} />
                {avatarUrl ? "Change photo" : "Upload photo"}
              </Button>
              {avatarUrl && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setAvatarUrl(undefined)}
                >
                  <Trash2 size={14} />
                  Remove
                </Button>
              )}
            </div>
          </div>
        </div>

        {/* Basic Details */}
        <div className="rounded-xl border border-border bg-white p-4 sm:p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-foreground">Basic details</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Update your name, username, and personal info.
            </p>
          </div>
          <div className="form-grid">
            <label className="form-field">
              Full name
              <input
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Your full name"
                aria-invalid={Boolean(errors.name)}
              />
              {errors.name && (
                <span className="text-[11px] text-destructive font-normal">{errors.name}</span>
              )}
            </label>

            <label className="form-field">
              Username
              <input
                required
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  setErrors((prev) => ({ ...prev, username: undefined }));
                }}
                placeholder="username"
                aria-invalid={Boolean(errors.username)}
              />
              {errors.username && (
                <span className="text-[11px] text-destructive font-normal">
                  {errors.username}
                </span>
              )}
            </label>

            <label className="form-field">
              Gender
              <select value={gender} onChange={(e) => setGender(e.target.value)}>
                {GENDER_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>

            <label className="form-field">
              Delivery city
              <select value={city} onChange={(e) => setCity(e.target.value)}>
                {CITIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {/* Contact Details */}
        <div className="rounded-xl border border-border bg-white p-4 sm:p-5 space-y-4">
          <div>
            <h2 className="text-sm font-bold text-foreground">Contact details</h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Used for order confirmations and delivery updates.
            </p>
          </div>
          <div className="form-grid">
            <label className="form-field">
              Email address
              <input
                required
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="you@example.com"
                aria-invalid={Boolean(errors.email)}
              />
              {errors.email && (
                <span className="text-[11px] text-destructive font-normal">{errors.email}</span>
              )}
            </label>

            <label className="form-field">
              Phone number
              <input
                required
                type="tel"
                inputMode="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  setErrors((prev) => ({ ...prev, phone: undefined }));
                }}
                placeholder="10-digit number"
                aria-invalid={Boolean(errors.phone)}
              />
              {errors.phone && (
                <span className="text-[11px] text-destructive font-normal">{errors.phone}</span>
              )}
            </label>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/account/personal-info")}
          >
            Cancel
          </Button>
          <Button type="submit">
            Save changes
            <Check size={15} />
          </Button>
        </div>
      </form>
    </div>
  );
}
