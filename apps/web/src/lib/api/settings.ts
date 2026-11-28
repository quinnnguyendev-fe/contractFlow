import { apiClient } from "./client"

export type OrganizationSettings = {
    id: string,
    name: string,
    slug: string,
    createdAt?: string,
    updatedAt?: string,
    role: "ADMIN" | "OWNER" | "MEMBER" | "VIEWER"
}

export type Profile = {
    id: string,
    name: string,
    slug: string,
    createdAt?: string,
    updatedAt?: string,
}

export async function getOrganizationSettings() {
    return apiClient<OrganizationSettings>('/organization-settings')
}

export async function updateOrganizationSettings(name: string) {
    return apiClient<OrganizationSettings>('/organization-settings', {
        method: 'PATCH',
        body: JSON.stringify({name})
    })
}

export async function getProfile() {
    return apiClient<Profile>('/users/me')
}

export async function updateProfile(name: string) {
    return apiClient<Profile>('/users/me', {
        method: "PATCH",
        body: JSON.stringify({name})
    })
}