"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  getOrganizationSettings,
  getProfile,
  OrganizationSettings,
  Profile,
  updateOrganizationSettings,
  updateProfile,
} from "@/lib/api/settings";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export default function SettingsPage() {
  const t = useTranslations("Settings");

  const [organization, setOrganization] = useState<OrganizationSettings | null>(
    null,
  );
  const [organizationName, setOrganizationName] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileName, setProfileName] = useState("");
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileError, setProfileError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");

  const { theme, setTheme } = useTheme();

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await getOrganizationSettings();
        setOrganization(data);
        setOrganizationName(data.name);

        const profileData = await getProfile();
        setProfile(profileData);
        setProfileName(profileData.name);
      } catch {
        setError(t("organization.errors.load"));
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, [t]);

  async function handleOrganizationSave() {
    if (!organizationName.trim()) {
      setError(t("organization.errors.nameRequired"));
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updated = await updateOrganizationSettings(organizationName.trim());

      setOrganization((current) =>
        current ? { ...current, ...updated } : current,
      );
      setOrganizationName(updated.name);
      setSuccess(t("organization.success"));
    } catch {
      setError(t("organization.errors.update"));
    } finally {
      setSaving(false);
    }
  }

  async function handleProfileSave() {
    if (!profileName.trim()) {
      setProfileError(t("profile.errors.nameRequired"));
      return;
    }

    try {
      setProfileSaving(true);
      setProfileError("");
      setProfileSuccess("");

      const updated = await updateProfile(profileName.trim());
      setProfile((current) => (current ? { ...current, ...updated } : updated));
      setProfileName(updated.name);
      setProfileSuccess(t("profile.success"));
    } catch {
      setProfileError(t("profile.errors.update"));
    } finally {
      setProfileSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">{t("title")}</h1>
        <p className="text-muted-foreground">{t("description")}</p>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>{t("organization.title")}</CardTitle>
          <CardDescription>{t("organization.description")}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">
              {t("organization.loading")}
            </p>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="organization-name">
                  {t("organization.name")}
                </Label>
                <Input
                  id="organization-name"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder={t("organization.namePlaceholder")}
                  disabled={
                    saving ||
                    (organization?.role !== "OWNER" &&
                      organization?.role !== "ADMIN")
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="organization-slug">
                  {t("organization.slug")}
                </Label>
                <Input
                  id="organization-slug"
                  value={organization?.slug || ""}
                  disabled
                />
                <p className="text-xs text-muted-foreground">
                  {t("organization.slugDescription")}
                </p>
              </div>

              {error && <p className="text-sm text-destructive">{error}</p>}
              {success && <p className="text-sm text-green-600">{success}</p>}

              {(organization?.role === "OWNER" ||
                organization?.role === "ADMIN") && (
                <Button
                  onClick={handleOrganizationSave}
                  disabled={saving || !organizationName.trim()}
                >
                  {saving ? t("organization.saving") : t("organization.save")}
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>{t("profile.title")}</CardTitle>
          <CardDescription>{t("profile.description")}</CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">
              {t("profile.loading")}
            </p>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="profile-name">{t("profile.name")}</Label>
                <Input
                  id="profile-name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder={t("profile.namePlaceholder")}
                  disabled={profileSaving}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="profile-slug">{t("profile.slug")}</Label>
                <Input id="profile-slug" value={profile?.slug ?? ""} disabled />
                <p className="text-xs text-muted-foreground">
                  {t("profile.slugDescription")}
                </p>
              </div>

              {profileError && (
                <p className="text-sm text-destructive">{profileError}</p>
              )}

              {profileSuccess && (
                <p className="text-sm text-green-600">{profileSuccess}</p>
              )}

              <Button
                onClick={handleProfileSave}
                disabled={profileSaving || !profileName.trim()}
              >
                {profileSaving ? t("profile.saving") : t("profile.save")}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>{t("appearance.title")}</CardTitle>
          <CardDescription>{t("appearance.description")}</CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="theme">{t("appearance.theme")}</Label>
            <select
              id="theme"
              value={theme ?? "system"}
              onChange={(e) => setTheme(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
            >
              <option value="light">{t("appearance.light")}</option>
              <option value="dark">{t("appearance.dark")}</option>
              <option value="system">{t("appearance.system")}</option>
            </select>

            <p className="text-xs text-muted-foreground">
              {t("appearance.themeDescription")}
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
