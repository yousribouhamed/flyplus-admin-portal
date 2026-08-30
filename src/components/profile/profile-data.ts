"use client";

import { useCallback, useEffect, useState } from "react";

export interface ProfileData {
  firstName: string;
  lastName: string;
  gender: string;
  nationality: string;
  role: string;
  travelAgency: string;
  dateOfBirth: string;
  email: string;
  phoneCode: string;
  phone: string;
}

export const DEFAULT_PROFILE: ProfileData = {
  firstName: "Yousri",
  lastName: "Bouhamed",
  gender: "Male",
  nationality: "Algerian",
  role: "Travel Agent",
  travelAgency: "Delta Wings",
  dateOfBirth: "",
  email: "yybouhamed@gmail.com",
  phoneCode: "+971",
  phone: "0586 272193",
};

const STORAGE_KEY = "fly-plus-admin-profile";

function readStoredProfile(): ProfileData {
  if (typeof window === "undefined") return DEFAULT_PROFILE;

  try {
    const value = window.localStorage.getItem(STORAGE_KEY);
    return value ? { ...DEFAULT_PROFILE, ...JSON.parse(value) } : DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function useProfileData() {
  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);

  useEffect(() => {
    setProfile(readStoredProfile());
  }, []);

  const saveProfile = useCallback((next: ProfileData | ((current: ProfileData) => ProfileData)) => {
    setProfile((current) => {
      const updated = typeof next === "function" ? next(current) : next;
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const deleteProfile = useCallback(() => {
    window.localStorage.removeItem(STORAGE_KEY);
    setProfile(DEFAULT_PROFILE);
  }, []);

  return { profile, saveProfile, deleteProfile };
}
