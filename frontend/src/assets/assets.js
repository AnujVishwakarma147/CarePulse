import appointment_img from "./appointment_img.png";
import header_img from "./header_img.png";
import group_profiles from "./group_profiles.png";
import profile_pic from "./profile_pic.png";
import contact_image from "./contact_image.png";
import about_image from "./about_image.png";
import logo from "./logo.svg";
import dropdown_icon from "./dropdown_icon.svg";
import menu_icon from "./menu_icon.svg";
import cross_icon from "./cross_icon.png";
import chats_icon from "./chats_icon.svg";
import verified_icon from "./verified_icon.svg";
import arrow_icon from "./arrow_icon.svg";
import info_icon from "./info_icon.svg";
import upload_icon from "./upload_icon.png";
import stripe_logo from "./stripe_logo.png";
import razorpay_logo from "./razorpay_logo.png";
import doc1 from "./doc1.png";
import doc2 from "./doc2.png";
import doc3 from "./doc3.png";
import doc4 from "./doc4.png";
import doc5 from "./doc5.png";
import doc6 from "./doc6.png";
import doc7 from "./doc7.png";
import doc8 from "./doc8.png";
import doc9 from "./doc9.png";
import doc10 from "./doc10.png";
import doc11 from "./doc11.png";
import doc12 from "./doc12.png";
import doc13 from "./doc13.png";
import doc14 from "./doc14.png";
import doc15 from "./doc15.png";
import Dermatologist from "./Dermatologist.svg";
import Gastroenterologist from "./Gastroenterologist.svg";
import General_physician from "./General_physician.svg";
import Gynecologist from "./Gynecologist.svg";
import Neurologist from "./Neurologist.svg";
import Pediatricians from "./Pediatricians.svg";

export const assets = {
  appointment_img,
  header_img,
  group_profiles,
  logo,
  chats_icon,
  verified_icon,
  info_icon,
  profile_pic,
  arrow_icon,
  contact_image,
  about_image,
  menu_icon,
  cross_icon,
  dropdown_icon,
  upload_icon,
  stripe_logo,
  razorpay_logo,
};

export const specialityData = [
  {
    speciality: "General physician",
    image: General_physician,
  },
  {
    speciality: "Gynecologist",
    image: Gynecologist,
  },
  {
    speciality: "Dermatologist",
    image: Dermatologist,
  },
  {
    speciality: "Pediatricians",
    image: Pediatricians,
  },
  {
    speciality: "Neurologist",
    image: Neurologist,
  },
  {
    speciality: "Gastroenterologist",
    image: Gastroenterologist,
  },
];

export const doctors = [
  {
    _id: "doc1",
    name: "Dr. Richard James",
    speciality: "General physician",
    degree: "MBBS, MD (Internal Medicine)",
    experience: "8 Years",
    fees: 500,
    address: {
      line1: "Sector 18",
      line2: "Noida, Uttar Pradesh",
    },
    about:
      "Experienced General Physician specializing in diabetes management, hypertension treatment, preventive healthcare, and routine health checkups.",
  },
  {
    _id: "doc2",
    name: "Dr. Emily Larson",
    speciality: "Gynecologist",
    degree: "MBBS, MS (Obstetrics & Gynecology)",
    experience: "10 Years",
    fees: 800,
    address: {
      line1: "Andheri West",
      line2: "Mumbai, Maharashtra",
    },
    about:
      "Expert in women’s health, pregnancy care, infertility treatment, PCOS management, and high-risk pregnancy consultations.",
  },
  {
    _id: "doc3",
    name: "Dr. Sarah Patel",
    speciality: "Dermatologist",
    degree: "MBBS, MD (Dermatology)",
    experience: "6 Years",
    fees: 700,
    address: {
      line1: "MG Road",
      line2: "Bengaluru, Karnataka",
    },
    about:
      "Specializes in acne treatment, eczema, psoriasis, skin allergies, pigmentation disorders, and cosmetic dermatology.",
  },
  {
    _id: "doc4",
    name: "Dr. Christopher Lee",
    speciality: "Pediatrician",
    degree: "MBBS, MD (Pediatrics)",
    experience: "7 Years",
    fees: 600,
    address: {
      line1: "Civil Lines",
      line2: "Prayagraj, Uttar Pradesh",
    },
    about:
      "Dedicated child specialist providing newborn care, vaccinations, nutrition guidance, and pediatric disease management.",
  },
  {
    _id: "doc5",
    name: "Dr. Jennifer Garcia",
    speciality: "Neurologist",
    degree: "MBBS, DM (Neurology)",
    experience: "12 Years",
    fees: 1200,
    address: {
      line1: "Banjara Hills",
      line2: "Hyderabad, Telangana",
    },
    about:
      "Treats migraines, epilepsy, stroke recovery, nerve disorders, and neurological conditions with advanced care.",
  },
  {
    _id: "doc6",
    name: "Dr. Andrew Williams",
    speciality: "Cardiologist",
    degree: "MBBS, DM (Cardiology)",
    experience: "11 Years",
    fees: 1500,
    address: {
      line1: "Connaught Place",
      line2: "New Delhi",
    },
    about:
      "Heart specialist focused on hypertension, heart failure, angiography consultation, and preventive cardiac care.",
  },
  {
    _id: "doc7",
    name: "Dr. Christopher Davis",
    speciality: "General physician",
    degree: "MBBS, MD",
    experience: "9 Years",
    fees: 500,
    address: {
      line1: "Rajendra Nagar",
      line2: "Indore, Madhya Pradesh",
    },
    about:
      "Provides treatment for fever, infections, lifestyle diseases, and preventive healthcare management.",
  },
  {
    _id: "doc8",
    name: "Dr. Timothy White",
    speciality: "Gynecologist",
    degree: "MBBS, MS",
    experience: "8 Years",
    fees: 850,
    address: {
      line1: "Malviya Nagar",
      line2: "Jaipur, Rajasthan",
    },
    about:
      "Experienced gynecologist offering maternity care, infertility consultations, and adolescent health services.",
  },
  {
    _id: "doc9",
    name: "Dr. Ava Mitchell",
    speciality: "Dermatologist",
    degree: "MBBS, MD (Dermatology)",
    experience: "5 Years",
    fees: 650,
    address: {
      line1: "Hazratganj",
      line2: "Lucknow, Uttar Pradesh",
    },
    about:
      "Expert in skin rejuvenation, acne scar treatment, laser procedures, and allergy-related skin conditions.",
  },
  {
    _id: "doc10",
    name: "Dr. Jeffrey King",
    speciality: "Orthopedic Surgeon",
    degree: "MBBS, MS (Orthopedics)",
    experience: "13 Years",
    fees: 1000,
    address: {
      line1: "Satellite Road",
      line2: "Ahmedabad, Gujarat",
    },
    about:
      "Specializes in joint replacement, fracture management, sports injuries, and arthritis treatment.",
  },
  {
    _id: "doc11",
    name: "Dr. Zoe Kelly",
    speciality: "Gastroenterologist",
    degree: "MBBS, DM (Gastroenterology)",
    experience: "10 Years",
    fees: 1100,
    address: {
      line1: "Koregaon Park",
      line2: "Pune, Maharashtra",
    },
    about:
      "Provides treatment for digestive disorders, liver diseases, acidity, IBS, and endoscopy consultations.",
  },
  {
    _id: "doc12",
    name: "Dr. Patrick Harris",
    speciality: "Neurologist",
    degree: "MBBS, DM (Neurology)",
    experience: "14 Years",
    fees: 1300,
    address: {
      line1: "Alkapuri",
      line2: "Vadodara, Gujarat",
    },
    about:
      "Experienced neurologist treating stroke, epilepsy, Parkinson’s disease, and nerve-related disorders.",
  },
  {
    _id: "doc13",
    name: "Dr. Chloe Evans",
    speciality: "ENT Specialist",
    degree: "MBBS, MS (ENT)",
    experience: "7 Years",
    fees: 700,
    address: {
      line1: "MP Nagar",
      line2: "Bhopal, Madhya Pradesh",
    },
    about:
      "Treats ear, nose, and throat disorders, sinus infections, hearing issues, and voice-related problems.",
  },
  {
    _id: "doc14",
    name: "Dr. Ryan Martinez",
    speciality: "Psychiatrist",
    degree: "MBBS, MD (Psychiatry)",
    experience: "9 Years",
    fees: 900,
    address: {
      line1: "Salt Lake",
      line2: "Kolkata, West Bengal",
    },
    about:
      "Provides mental health support for anxiety, depression, stress management, sleep disorders, and counseling.",
  },
  {
    _id: "doc15",
    name: "Dr. Amelia Hill",
    speciality: "Ophthalmologist",
    degree: "MBBS, MS (Ophthalmology)",
    experience: "6 Years",
    fees: 750,
    address: {
      line1: "Anna Nagar",
      line2: "Chennai, Tamil Nadu",
    },
    about:
      "Eye specialist offering vision correction, cataract consultation, glaucoma screening, and eye health management.",
  },
];
