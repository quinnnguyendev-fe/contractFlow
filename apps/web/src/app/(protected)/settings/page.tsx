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

export default function SettingsPage() {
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
      } catch (err) {
        setError("Failed to load organization settings.");
      } finally {
        setLoading(false);
      }
    }

    loadSettings();
  }, []);

  async function handleOrganizationSave() {
    if (!organizationName.trim()) {
      setError("Organization name is required.");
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
      setSuccess("Organization settings saved successfully.");
    } catch {
      setError("Failed to update organization settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handleProfileSave() {
    if (!profileName.trim()) {
      setProfileError("Name is required.");
      return;
    }

    try {
      setProfileSaving(true);
      setProfileError("");
      setProfileSuccess("");

      const updated = await updateProfile(profileName.trim());
      setProfile((current) => (current ? { ...current, ...updated } : updated));
      setProfileName(updated.name);
      setProfileSuccess("Profile updated successfully.");
    } catch {
      setProfileError("Failed to update profile.");
    } finally {
      setProfileSaving(false);
    }
  }

  return (
    <div className="max-w-3xl space-y-6">
      <div className="space-y-2">
        <h1 className="text-2xl font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground">
          Configure your organization and application preferences.
        </p>
      </div>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Organization</CardTitle>
          <CardDescription>
            Manage your organization's information.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">
              Loading organization settings...
            </p>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="organization-name">Organization name</Label>
                <Input
                  id="organization-name"
                  value={organizationName}
                  onChange={(e) => setOrganizationName(e.target.value)}
                  placeholder="Enter organization name"
                  disabled={
                    saving ||
                    (organization?.role !== "OWNER" &&
                      organization?.role !== "ADMIN")
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="organization-slug">Organization slug</Label>
                <Input
                  id="organization-slug"
                  value={organization?.slug || ""}
                  disabled
                />
                <p className="text-xs text-muted-foreground">
                  Organization slug cannot be changed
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
                  {saving ? "Saving..." : "Save Changes"}
                </Button>
              )}
            </>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>
            Manage your personal account information.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading profile...</p>
          ) : (
            <>
              <div className="space-y-2">
                <Label htmlFor="profile-name">Name</Label>
                <Input
                  id="profile-name"
                  value={profileName}
                  onChange={(e) => setProfileName(e.target.value)}
                  placeholder="Enter your name"
                  disabled={profileSaving}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-slug">Slug</Label>
                <Input id="profile-slug" value={profile?.slug ?? ""} disabled />
                <p className="text-xs text-muted-foreground">
                  Profile slug cannot be changed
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
                {profileSaving ? "Saving..." : "Save Profile"}
              </Button>
            </>
          )}
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader>
          <CardTitle>Appearance</CardTitle>
          <CardDescription>
            Customize how ContractFlow looks on your device.
          </CardDescription>
        </CardHeader>

        <CardContent>
          <div className="space-y-2">
            <Label htmlFor="theme">Theme</Label>
            <select
              id="theme"
              value={theme ?? "system"}
              onChange={(e) => setTheme(e.target.value)}
              className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-sm shadow-sm"
            >
              <option value="light">Light</option>
              <option value="dark">Dark</option>
              <option value="system">System</option>
            </select>

            <p className="text-xs text-muted-foreground">
              Choose your preferred appearance for ContractFlow.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
