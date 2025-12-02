"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { User, Mail, Lock, Bell, Moon, Shield, Save, Loader2, CheckCircle } from "lucide-react";
import { useUser, useClerk } from "@clerk/nextjs";

const SettingsSection = ({ title, icon: Icon, children }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-panel p-6 rounded-2xl mb-6"
    >
        <div className="flex items-center gap-3 mb-6 border-b border-[#456882]/20 pb-4">
            <div className="p-2 bg-[#1B3C53]/10 rounded-lg">
                <Icon className="text-[#1B3C53]" size={24} />
            </div>
            <h2 className="text-xl font-bold text-[#1B3C53]">{title}</h2>
        </div>
        {children}
    </motion.div>
);

const InputGroup = ({ label, type = "text", value, onChange, placeholder, disabled = false }) => (
    <div className="mb-4">
        <label className="block text-sm font-medium text-[#234C68] mb-1">{label}</label>
        <input
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            disabled={disabled}
            className="w-full px-4 py-2 rounded-lg bg-white/50 border border-[#456882]/30 focus:border-[#1B3C53] focus:ring-1 focus:ring-[#1B3C53] outline-none transition-all text-[#1B3C53] placeholder:text-[#456882]/50 disabled:opacity-60 disabled:cursor-not-allowed"
        />
    </div>
);

const Toggle = ({ label, description, checked, onChange }) => {
    return (
        <div className="flex items-center justify-between py-3">
            <div>
                <h3 className="text-sm font-medium text-[#1B3C53]">{label}</h3>
                <p className="text-xs text-[#456882]">{description}</p>
            </div>
            <button
                onClick={() => onChange(!checked)}
                className={`relative w-11 h-6 rounded-full transition-colors ${checked ? "bg-[#1B3C53]" : "bg-[#456882]/30"
                    }`}
            >
                <span
                    className={`absolute top-1 left-1 w-4 h-4 rounded-full bg-white transition-transform ${checked ? "translate-x-5" : "translate-x-0"
                        }`}
                />
            </button>
        </div>
    );
};

export default function SettingsPage() {
    const { user, isLoaded } = useUser();
    const { openUserProfile } = useClerk();
    const [isSaving, setIsSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState("");

    // Form State
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [bio, setBio] = useState("");

    // Preferences State
    const [emailNotifications, setEmailNotifications] = useState(true);
    const [pushNotifications, setPushNotifications] = useState(false);
    const [marketingEmails, setMarketingEmails] = useState(false);

    // Appearance State
    const [darkMode, setDarkMode] = useState(false);
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        if (isLoaded && user) {
            setFirstName(user.firstName || "");
            setLastName(user.lastName || "");
            setBio(user.unsafeMetadata?.bio || "");

            const prefs = user.unsafeMetadata?.preferences || {};
            setEmailNotifications(prefs.emailNotifications ?? true);
            setPushNotifications(prefs.pushNotifications ?? false);
            setMarketingEmails(prefs.marketingEmails ?? false);
            setDarkMode(prefs.darkMode ?? false);
            setReducedMotion(prefs.reducedMotion ?? false);
        }
    }, [isLoaded, user]);

    // Apply appearance settings immediately for preview
    useEffect(() => {
        if (darkMode) {
            document.documentElement.classList.add("dark");
        } else {
            document.documentElement.classList.remove("dark");
        }
    }, [darkMode]);

    useEffect(() => {
        if (reducedMotion) {
            document.documentElement.classList.add("reduce-motion");
        } else {
            document.documentElement.classList.remove("reduce-motion");
        }
    }, [reducedMotion]);

    const handleSave = async () => {
        if (!user) return;
        setIsSaving(true);
        setSaveMessage("");

        try {
            await user.update({
                firstName,
                lastName,
                unsafeMetadata: {
                    ...user.unsafeMetadata,
                    bio,
                    preferences: {
                        emailNotifications,
                        pushNotifications,
                        marketingEmails,
                        darkMode,
                        reducedMotion
                    }
                }
            });
            setSaveMessage("Settings saved successfully!");
            setTimeout(() => setSaveMessage(""), 3000);
        } catch (error) {
            console.error("Error saving settings:", error);
            setSaveMessage("Failed to save settings.");
        } finally {
            setIsSaving(false);
        }
    };

    const handleAvatarChange = () => {
        openUserProfile({ label: "account" });
    };

    const handlePasswordChange = () => {
        openUserProfile({ label: "security" });
    };

    if (!isLoaded) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <Loader2 className="animate-spin text-[#1B3C53]" size={32} />
            </div>
        );
    }

    return (
        <div className="min-h-screen pb-20 md:pl-[270px] pt-20 px-4 md:px-8">
            <div className="max-w-4xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-8"
                >
                    <h1 className="text-3xl font-bold text-[#1B3C53] mb-2">Settings</h1>
                    <p className="text-[#234C68]">Manage your account preferences and settings</p>
                </motion.div>

                <SettingsSection title="Profile Information" icon={User}>
                    <div className="flex flex-col md:flex-row gap-8 items-start">
                        <div className="flex flex-col items-center gap-4">
                            <div className="w-24 h-24 rounded-full bg-[#1B3C53]/10 flex items-center justify-center overflow-hidden border-4 border-white shadow-lg">
                                <img
                                    src={user?.imageUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            </div>
                            <button
                                onClick={handleAvatarChange}
                                className="text-sm font-medium text-[#1B3C53] hover:text-[#234C68] transition-colors"
                            >
                                Change Avatar
                            </button>
                        </div>
                        <div className="flex-1 w-full">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <InputGroup
                                    label="First Name"
                                    value={firstName}
                                    onChange={(e) => setFirstName(e.target.value)}
                                    placeholder="John"
                                />
                                <InputGroup
                                    label="Last Name"
                                    value={lastName}
                                    onChange={(e) => setLastName(e.target.value)}
                                    placeholder="Doe"
                                />
                            </div>
                            <InputGroup
                                label="Bio"
                                value={bio}
                                onChange={(e) => setBio(e.target.value)}
                                placeholder="Tell us about yourself..."
                            />
                            <div className="flex items-center justify-end mt-4 gap-4">
                                {saveMessage && (
                                    <span className={`text-sm ${saveMessage.includes("Failed") ? "text-red-500" : "text-green-600"} flex items-center gap-1`}>
                                        {!saveMessage.includes("Failed") && <CheckCircle size={14} />}
                                        {saveMessage}
                                    </span>
                                )}
                                <button
                                    onClick={handleSave}
                                    disabled={isSaving}
                                    className="flex items-center gap-2 px-6 py-2 bg-[#1B3C53] text-white rounded-lg hover:bg-[#234C68] transition-colors shadow-lg hover:shadow-xl hover:-translate-y-0.5 transform duration-200 disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isSaving ? <Loader2 className="animate-spin" size={18} /> : <Save size={18} />}
                                    {isSaving ? "Saving..." : "Save Changes"}
                                </button>
                            </div>
                        </div>
                    </div>
                </SettingsSection>

                <SettingsSection title="Account Security" icon={Shield}>
                    <InputGroup
                        label="Email Address"
                        type="email"
                        value={user?.primaryEmailAddress?.emailAddress || ""}
                        disabled
                    />
                    <div className="border-t border-[#456882]/20 my-4 pt-4">
                        <h3 className="text-sm font-medium text-[#1B3C53] mb-4">Password</h3>
                        <button
                            onClick={handlePasswordChange}
                            className="px-4 py-2 border border-[#456882]/30 rounded-lg text-[#1B3C53] hover:bg-[#1B3C53]/5 transition-colors text-sm font-medium"
                        >
                            Change Password
                        </button>
                    </div>
                </SettingsSection>

                <SettingsSection title="Preferences" icon={Bell}>
                    <div className="space-y-2">
                        <Toggle
                            label="Email Notifications"
                            description="Receive emails about your account activity"
                            checked={emailNotifications}
                            onChange={setEmailNotifications}
                        />
                        <Toggle
                            label="Push Notifications"
                            description="Receive push notifications on your device"
                            checked={pushNotifications}
                            onChange={setPushNotifications}
                        />
                        <Toggle
                            label="Marketing Emails"
                            description="Receive emails about new features and special offers"
                            checked={marketingEmails}
                            onChange={setMarketingEmails}
                        />
                    </div>
                </SettingsSection>

                <SettingsSection title="Appearance" icon={Moon}>
                    <div className="space-y-2">
                        <Toggle
                            label="Dark Mode"
                            description="Switch between light and dark themes"
                            checked={darkMode}
                            onChange={setDarkMode}
                        />
                        <Toggle
                            label="Reduced Motion"
                            description="Minimize animations for a simpler experience"
                            checked={reducedMotion}
                            onChange={setReducedMotion}
                        />
                    </div>
                </SettingsSection>
            </div>
        </div>
    );
}
