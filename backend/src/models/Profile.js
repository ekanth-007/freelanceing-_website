import mongoose from "mongoose";
import { applyJsonTransform } from "./plugins.js";

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    category: { type: String, default: "Backend" },
    proficiency: { type: String, default: "Intermediate" },
    featured: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { _id: true },
);
applyJsonTransform(skillSchema);

const experienceSchema = new mongoose.Schema(
  {
    company: { type: String, default: "" },
    roleTitle: { type: String, default: "" },
    descriptionHtml: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: null },
    current: { type: Boolean, default: false },
    displayOrder: { type: Number, default: 0 },
  },
  { _id: true },
);
applyJsonTransform(experienceSchema);

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, default: "" },
    degree: { type: String, default: "" },
    fieldOfStudy: { type: String, default: "" },
    descriptionHtml: { type: String, default: "" },
    startDate: { type: String, default: "" },
    endDate: { type: String, default: null },
    displayOrder: { type: Number, default: 0 },
  },
  { _id: true },
);
applyJsonTransform(educationSchema);

const socialLinkSchema = new mongoose.Schema(
  {
    platform: { type: String, default: "" },
    label: { type: String, default: "" },
    url: { type: String, default: "" },
    displayOrder: { type: Number, default: 0 },
    visible: { type: Boolean, default: true },
  },
  { _id: true },
);
applyJsonTransform(socialLinkSchema);

const profileSchema = new mongoose.Schema(
  {
    singletonKey: { type: String, unique: true, default: "default" },
    fullName: { type: String, default: "Eknath Changade" },
    professionalTitle: { type: String, default: "Freelance Java & React Developer" },
    tagline: { type: String, default: "Freelance Java & React Developer · Pune" },
    summary: { type: String, default: "" },
    biographyHtml: { type: String, default: "" },
    email: { type: String, default: "" },
    phone: { type: String, default: "" },
    location: { type: String, default: "Pune, Maharashtra, India" },
    timezone: { type: String, default: "Asia/Kolkata" },
    yearsExperience: { type: Number, default: 1 },
    profileImageId: { type: String, default: "/profile.jpg" },
    resumeMediaId: { type: String, default: null },
    skills: { type: [skillSchema], default: [] },
    experiences: { type: [experienceSchema], default: [] },
    education: { type: [educationSchema], default: [] },
    socialLinks: { type: [socialLinkSchema], default: [] },
  },
  { timestamps: true },
);

applyJsonTransform(profileSchema, ["singletonKey"]);

export const Profile = mongoose.model("Profile", profileSchema);
