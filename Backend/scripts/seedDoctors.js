import 'dotenv/config'
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'
import sharp from 'sharp'
import { v2 as cloudinary } from 'cloudinary'
import connectDB from '../Config/mongodb.js'
import connectCloudinary from '../Config/cloudinary.js'
import doctorModel from '../models/doctorModel.js'

const scriptDir = path.dirname(fileURLToPath(import.meta.url))
const projectRoot = path.resolve(scriptDir, '../..')
const assetsFile = path.join(projectRoot, 'frontend/src/assets/assets.js')
const imagesDir = path.join(projectRoot, 'frontend/src/assets')
const defaultPassword = process.env.SEED_DOCTOR_PASSWORD

if (!defaultPassword || defaultPassword.length < 12) {
  console.error('SEED_DOCTOR_PASSWORD must be set to at least 12 characters.')
  process.exit(1)
}

const uploadDoctorImage = async (imagePath) => {
  const imageBuffer = await sharp(imagePath)
    .resize(1000, 1000, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer()

  return new Promise((resolve, reject) => {
    const upload = cloudinary.uploader.upload_stream(
      { resource_type: 'image', folder: 'CarePulse/doctors' },
      (error, result) => error ? reject(error) : resolve(result)
    )
    upload.end(imageBuffer)
  })
}

const makeEmail = (name, index) => {
  const slug = name
    .toLowerCase()
    .replace(/^dr\.\s*/, '')
    .replace(/[^a-z0-9]+/g, '.')
    .replace(/^\.|\.$/g, '')

  return `${slug || `doctor${index + 1}`}@CarePulse.test`
}

const loadDoctorsFromAssets = async () => {
  const source = await fs.readFile(assetsFile, 'utf8')
  const marker = 'export const doctors ='
  const start = source.indexOf(marker)

  if (start === -1) throw new Error('Doctors array was not found in frontend assets.js')

  const doctorsSource = source
    .slice(start + marker.length)
    .trim()
    .replace(/;?\s*$/, '')
    .replace(/image:\s*doc(\d+)/g, "image: 'doc$1.png'")

  return Function(`"use strict"; return (${doctorsSource})`)()
}

const seedDoctors = async () => {
  const doctors = await loadDoctorsFromAssets()
  const hashedPassword = await bcrypt.hash(defaultPassword, 10)
  let added = 0
  let skipped = 0

  connectCloudinary()
  await connectDB()

  for (const [index, doctor] of doctors.entries()) {
    const existing = await doctorModel.findOne({ name: doctor.name })
    if (existing) {
      skipped += 1
      console.log(`Skipped existing: ${doctor.name}`)
      continue
    }

    const imagePath = path.join(imagesDir, doctor.image)
    const imageUpload = await uploadDoctorImage(imagePath)

    await doctorModel.create({
      name: doctor.name,
      email: makeEmail(doctor.name, index),
      password: hashedPassword,
      image: imageUpload.secure_url,
      speciality: doctor.speciality,
      degree: doctor.degree,
      experience: doctor.experience,
      about: doctor.about,
      fees: doctor.fees,
      address: doctor.address,
      date: Date.now()
    })

    added += 1
    console.log(`Added (${added}/${doctors.length}): ${doctor.name}`)
  }

  console.log(`Seed complete. Added: ${added}, skipped: ${skipped}, total assets: ${doctors.length}`)
}

try {
  await seedDoctors()
} catch (error) {
  console.error(`Seed failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await mongoose.disconnect()
}
