import appointment_img from './appointment_img.webp'
import header_img from './header_img.webp'
import group_profiles from './group_profiles.png'
import profile_pic from './profile_pic.png'
import contact_image from './contact_image.webp'
import about_image from './about_image.webp'
import logo from './logo.svg'
import dropdown_icon from './dropdown_icon.svg'
import menu_icon from './menu_icon.svg'
import cross_icon from './cross_icon.png'
import chats_icon from './chats_icon.svg'
import verified_icon from './verified_icon.svg'
import arrow_icon from './arrow_icon.svg'
import info_icon from './info_icon.svg'
import upload_icon from './upload_icon.png'
import stripe_logo from './stripe_logo.png'
import razorpay_logo from './razorpay_logo.png'
import doc1 from './doc1.webp'
import doc2 from './doc2.webp'
import doc3 from './doc3.webp'
import doc4 from './doc4.webp'
import doc5 from './doc5.webp'
import doc6 from './doc6.webp'
import doc7 from './doc7.webp'
import doc8 from './doc8.webp'
import doc9 from './doc9.webp'
import doc10 from './doc10.webp'
import doc11 from './doc11.webp'
import doc12 from './doc12.webp'
import doc13 from './doc13.webp'
import doc14 from './doc14.webp'
import doc15 from './doc15.webp'
import doc16 from './doc16.webp'
import doc17 from './doc17.webp'
import doc18 from './doc18.webp'
import doc19 from './doc19.webp'
import doc20 from './doc20.webp'
import doc21 from './doc21.webp'
import doc22 from './doc22.webp'
import doc23 from './doc23.webp'
import doc24 from './doc24.webp'
import doc25 from './doc25.webp'
import doc26 from './doc26.webp'
import doc27 from './doc27.webp'
import doc28 from './doc28.webp'
import doc29 from './doc29.webp'
import doc30 from './doc30.webp'
import doc31 from './doc31.webp'
import doc32 from './doc32.webp'
import doc33 from './doc33.webp'
import doc34 from './doc34.webp'
import doc35 from './doc35.webp'
import doc36 from './doc36.webp'
import doc37 from './doc37.webp'
import doc38 from './doc38.webp'
import doc39 from './doc39.webp'
import doc40 from './doc40.webp'
import doc41 from './doc41.webp'
import doc42 from './doc42.webp'
import doc43 from './doc43.webp'
import doc44 from './doc44.webp'
import doc45 from './doc45.webp'
import doc46 from './doc46.webp'
import doc47 from './doc47.webp'
import doc48 from './doc48.webp'
import Dermatologist from './Dermatologist.svg'
import Gastroenterologist from './Gastroenterologist.svg'
import General_physician from './General_physician.svg'
import Gynecologist from './Gynecologist.svg'
import Neurologist from './Neurologist.svg'
import Pediatricians from './Pediatricians.svg'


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
    razorpay_logo
}

export const specialityData = [
    {
        speciality: 'General physician',
        image: General_physician
    },
    {
        speciality: 'Gynecologist',
        image: Gynecologist
    },
    {
        speciality: 'Dermatologist',
        image: Dermatologist
    },
    {
        speciality: 'Pediatricians',
        image: Pediatricians
    },
    {
        speciality: 'Neurologist',
        image: Neurologist
    },
    {
        speciality: 'Gastroenterologist',
        image: Gastroenterologist
    },
    {
        speciality: 'Eye Specialist',
        image: Neurologist
    },
    {
        speciality: 'Cardiologist',
        image: General_physician
    },
    {
        speciality: 'Dentist',
        image: General_physician
    },
    {
        speciality: 'ENT Specialist',
        image: Gastroenterologist
    },
    {
        speciality: 'Orthopedic Surgeon',
        image: General_physician
    },
    {
        speciality: 'Psychiatrist',
        image: Neurologist
    },
    {
        speciality: 'Urologist',
        image: Gastroenterologist
    },
]

export const doctors = [
    {
        _id: 'doc1',
        name: 'Dr. Emily Larson',
        image: doc1,
        speciality: 'Gynecologist',
        degree: 'MBBS',
        experience: '3 Years',
        about: 'Dr. Larson is passionate about women\'s health, offering comprehensive care ranging from adolescent gynecology to menopausal management. She is highly skilled in preconception counseling and managing high-risk pregnancies.',
        fees: 300,
        address: {
            line1: 'B-Block Market',
            line2: 'Vasant Kunj, New Delhi, Delhi'
        }
    },
    {
        _id: 'doc2',
        name: 'Dr. Nancy Moris',
        image: doc2,
        speciality: 'Dermatologist',
        degree: 'MBBS',
        experience: '1 Years',
        about: 'Dr. Moris focuses on clinical and cosmetic dermatology. She provides personalized skincare regimens and treatments for acne, eczema, and psoriasis, helping patients achieve healthy, glowing skin through evidence-based medicine.',
        fees: 300,
        address: {
            line1: '80 Feet Road, 4th Block',
            line2: 'Koramangala, Bengaluru, Karnataka'
        }
    },
    {
        _id: 'doc3',
        name: 'Dr. Richard James',
        image: doc3,
        speciality: 'General physician',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. James is a dedicated primary care physician who excels in managing chronic conditions like hypertension and diabetes. He believes in a holistic approach to patient wellness and emphasizes the importance of routine health screenings.',
        fees: 500,
        address: {
            line1: 'Clinic 12, Link Road',
            line2: 'Andheri West, Mumbai, Maharashtra'
        }
    },
    {
        _id: 'doc4',
        name: 'Dr. Christopher Lee',
        image: doc4,
        speciality: 'Pediatricians',
        degree: 'MBBS',
        experience: '2 Years',
        about: 'Dr. Lee provides compassionate care for infants, children, and adolescents. His expertise includes immunization schedules, developmental milestones monitoring, and treating common childhood infections with a gentle touch.',
        fees: 400,
        address: {
            line1: 'GN Chetty Road',
            line2: 'T Nagar, Chennai, Tamil Nadu'
        }
    },
    {
        _id: 'doc5',
        name: 'Dr. Andrew Williams',
        image: doc5,
        speciality: 'Neurologist',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Williams is an expert in neurodegenerative diseases and stroke recovery. He works closely with multidisciplinary teams to provide comprehensive neuro-rehabilitation and advanced care for cognitive disorders.',
        fees: 500,
        address: {
            line1: 'Allenby Court, Park Street',
            line2: 'Park Street, Kolkata, West Bengal'
        }
    },
    {
        _id: 'doc6',
        name: 'Dr. Christopher Davis',
        image: doc6,
        speciality: 'General physician',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Davis has a strong commitment to delivering comprehensive medical care, focusing on preventive medicine, early diagnosis, and effective treatment strategies for acute viral illnesses and lifestyle disorders.',
        fees: 500,
        address: {
            line1: 'Phoenix Mall Road',
            line2: 'Viman Nagar, Pune, Maharashtra'
        }
    },
    {
        _id: 'doc7',
        name: 'Dr. Timothy White',
        image: doc7,
        speciality: 'Gynecologist',
        degree: 'MBBS',
        experience: '3 Years',
        about: 'Dr. White is known for his empathetic approach to reproductive health. He specializes in minimally invasive gynecological procedures, family planning, and the management of PCOS and endometriosis.',
        fees: 600,
        address: {
            line1: 'Titanium City Centre',
            line2: 'SG Highway, Ahmedabad, Gujarat'
        }
    },
    {
        _id: 'doc8',
        name: 'Dr. Jeffrey King',
        image: doc8,
        speciality: 'Pediatricians',
        degree: 'MBBS',
        experience: '2 Years',
        about: 'Dr. King is deeply committed to pediatric wellness, focusing on nutritional counseling, asthma management in children, and creating a comfortable, stress-free environment for his young patients and their parents.',
        fees: 400,
        address: {
            line1: 'Patrakarpuram Chauraha',
            line2: 'Gomti Nagar, Lucknow, Uttar Pradesh'
        }
    },
    {
        _id: 'doc9',
        name: 'Dr. Patrick Harris',
        image: doc9,
        speciality: 'Neurologist',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Harris is skilled in electrophysiology and managing neuromuscular disorders. He provides evidence-based care for chronic headaches, neuropathic pain, and sleep-related neurological issues.',
        fees: 500,
        address: {
            line1: 'E-3, Bittan Market',
            line2: 'Arera Colony, Bhopal, Madhya Pradesh'
        }
    },
    {
        _id: 'doc10',
        name: 'Dr. Ryan Martinez',
        image: doc10,
        speciality: 'Gynecologist',
        degree: 'MBBS',
        experience: '3 Years',
        about: 'Dr. Martinez offers expert care in maternal-fetal medicine. He is highly regarded for his supportive care during labor and delivery, as well as his proficiency in managing complex obstetric emergencies.',
        fees: 550,
        address: {
            line1: 'Palm Beach Road',
            line2: 'Vashi, Navi Mumbai, Maharashtra'
        }
    },
    {
        _id: 'doc11',
        name: 'Dr. Jennifer Garcia',
        image: doc11,
        speciality: 'Neurologist',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Garcia specializes in the diagnosis and management of complex neurological disorders. She has a keen interest in migraine management, epilepsy, and peripheral neuropathy, striving to improve her patients\' quality of life.',
        fees: 500,
        address: {
            line1: 'Road No. 36',
            line2: 'Jubilee Hills, Hyderabad, Telangana'
        }
    },
    {
        _id: 'doc12',
        name: 'Dr. Henry Walker',
        image: doc12,
        speciality: 'General physician',
        degree: 'MBBS',
        experience: '5 Years',
        about: 'Dr. Walker focuses on everyday medical concerns, preventive care, early diagnosis, and long-term health planning. He is highly experienced in geriatric care and chronic disease management for older adults.',
        fees: 250,
        address: {
            line1: '100 Feet Road',
            line2: 'Indiranagar, Bengaluru, Karnataka'
        }
    },
    {
        _id: 'doc13',
        name: 'Dr. Ava Mitchell',
        image: doc13,
        speciality: 'Dermatologist',
        degree: 'MBBS',
        experience: '1 Years',
        about: 'Dr. Mitchell integrates modern dermato-surgical techniques with clinical dermatology. She is dedicated to addressing complex skin allergies, hair fall concerns, and providing customized anti-aging treatments.',
        fees: 300,
        address: {
            line1: 'Gaurav Tower Marg',
            line2: 'Malviya Nagar, Jaipur, Rajasthan'
        }
    },
    {
        _id: 'doc14',
        name: 'Dr. Nathan Scott',
        image: doc14,
        speciality: 'Dermatologist',
        degree: 'MBBS',
        experience: '3 Years',
        about: 'Dr. Scott treats common and chronic skin concerns with a focus on clear diagnosis and practical care routines. He is well-versed in laser therapies for scar reduction and pigmentation correction.',
        fees: 350,
        address: {
            line1: 'Mindspace Junction',
            line2: 'HITEC City, Hyderabad, Telangana'
        }
    },
    {
        _id: 'doc15',
        name: 'Dr. Zoe Kelly',
        image: doc15,
        speciality: 'Neurologist',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Kelly focuses on neuro-immunology and movement disorders. Her clinical practice involves rigorous diagnostic evaluations and developing personalized treatment protocols for conditions like Parkinson\'s disease and Multiple Sclerosis.',
        fees: 450,
        address: {
            line1: 'SCO 14, Sector 17E',
            line2: 'Sector 17, Chandigarh'
        }
    },
    {
        _id: 'doc16',
        name: 'Dr. Ethan Brown',
        image: doc16,
        speciality: 'Neurologist',
        degree: 'MBBS',
        experience: '6 Years',
        about: 'Dr. Brown helps patients manage complex nerve conditions, seizure concerns, and movement disorders. He utilizes the latest EEG and EMG diagnostic tools to formulate precise, effective treatment strategies.',
        fees: 300,
        address: {
            line1: 'Linking Road',
            line2: 'Bandra West, Mumbai, Maharashtra'
        }
    },
    {
        _id: 'doc17',
        name: 'Dr. Samuel Morris',
        image: doc17,
        speciality: 'Eye Specialist',
        degree: 'MBBS',
        experience: '6 Years',
        about: 'Dr. Morris provides comprehensive eye health consultations, specializing in cataract evaluation and glaucoma management. He is dedicated to preserving vision through advanced optical therapies and precise surgical recommendations.',
        fees: 200,
        address: {
            line1: '11th Main Road, 4th Block',
            line2: 'Jayanagar, Bengaluru, Karnataka'
        }
    },
    {
        _id: 'doc18',
        name: 'Dr. Daniel Carter',
        image: doc18,
        speciality: 'Dentist',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Carter offers thorough dental consultations, emphasizing painless root canal treatments and restorative dentistry. He helps patients maintain excellent oral hygiene and provides aesthetic smile designing services.',
        fees: 350,
        address: {
            line1: 'Telecom Nagar',
            line2: 'Gachibowli, Hyderabad, Telangana'
        }
    },
    {
        _id: 'doc19',
        name: 'Dr. Benjamin Reed',
        image: doc19,
        speciality: 'Orthopedic Surgeon',
        degree: 'MBBS',
        experience: '7 Years',
        about: 'Dr. Reed is a specialist in joint replacements and sports medicine. He helps patients recover from severe fractures and severe arthritis, utilizing both conservative physiotherapy and advanced surgical interventions.',
        fees: 300,
        address: {
            line1: 'SV Road, Malad',
            line2: 'Malad West, Mumbai, Maharashtra'
        }
    },
    {
        _id: 'doc20',
        name: 'Dr. Lucas Bennett',
        image: doc20,
        speciality: 'Urologist',
        degree: 'MBBS',
        experience: '8 Years',
        about: 'Dr. Bennett provides expert urology consultations for recurrent urinary tract infections, kidney stones, and prostate health. He is well-regarded for his expertise in minimally invasive urological surgeries.',
        fees: 250,
        address: {
            line1: '27th Main Road, Sector 1',
            line2: 'HSR Layout, Bengaluru, Karnataka'
        }
    },
    {
        _id: 'doc21',
        name: 'Dr. Adam Foster',
        image: doc21,
        speciality: 'Pediatricians',
        degree: 'MBBS',
        experience: '8 Years',
        about: 'Dr. Foster provides exemplary pediatric care, specializing in neonatal care and adolescent medicine. He is highly trusted by parents for his thorough approach to managing recurrent pediatric fevers and respiratory issues.',
        fees: 650,
        address: {
            line1: 'Hiranandani Gardens',
            line2: 'Powai, Mumbai, Maharashtra'
        }
    },
    {
        _id: 'doc22',
        name: 'Dr. Isaac Bell',
        image: doc22,
        speciality: 'Gastroenterologist',
        degree: 'MBBS',
        experience: '3 Years',
        about: 'Dr. Bell supports patients dealing with chronic acidity, stomach ulcers, and inflammatory bowel disease (IBD). He advocates for dietary modifications alongside medical treatments for optimal gut health.',
        fees: 500,
        address: {
            line1: 'ITPL Main Road',
            line2: 'Whitefield, Bengaluru, Karnataka'
        }
    },
    {
        _id: 'doc23',
        name: 'Dr. Mason Bailey',
        image: doc23,
        speciality: 'Cardiologist',
        degree: 'MBBS',
        experience: '5 Years',
        about: 'Dr. Bailey is an interventional cardiologist focused on managing arrhythmias and heart failure. He is dedicated to educating his patients on lifestyle modifications to prevent premature cardiovascular diseases.',
        fees: 400,
        address: {
            line1: 'Raj Bhavan Road',
            line2: 'Somajiguda, Hyderabad, Telangana'
        }
    },
    {
        _id: 'doc24',
        name: 'Dr. Owen Price',
        image: doc24,
        speciality: 'ENT Specialist',
        degree: 'MBBS',
        experience: '9 Years',
        about: 'Dr. Price treats complex sinus problems, sleep apnea, and vocal cord disorders. With nearly a decade of experience, he is renowned for his precise diagnostic skills and minimally invasive endoscopic sinus surgeries.',
        fees: 700,
        address: {
            line1: 'Tilak Bhavan, TT Circle',
            line2: 'Dadar East, Mumbai, Maharashtra'
        }
    },
    {
        _id: 'doc25',
        name: 'Dr. Aaron Cox',
        image: doc25,
        speciality: 'Psychiatrist',
        degree: 'MBBS',
        experience: '5 Years',
        about: 'Dr. Cox provides comprehensive mental health assessments and personalized treatment plans for mood disorders, PTSD, and severe stress. He emphasizes a combination of psychotherapy and modern pharmacotherapy.',
        fees: 550,
        address: {
            line1: 'Margosa Road',
            line2: 'Malleshwaram, Bengaluru, Karnataka'
        }
    },
    {
        _id: 'doc26',
        name: 'Dr. Chloe Evans',
        image: doc26,
        speciality: 'General physician',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Evans is an approachable primary care doctor who emphasizes patient education. She expertly handles adult vaccinations, annual health check-ups, and the medical management of thyroid disorders and obesity.',
        fees: 500,
        address: {
            line1: 'Scheme 54, PU4',
            line2: 'Vijay Nagar, Indore, Madhya Pradesh'
        }
    },
    {
        _id: 'doc27',
        name: 'Dr. Amelia Hill',
        image: doc27,
        speciality: 'Dermatologist',
        degree: 'MBBS',
        experience: '1 Years',
        about: 'Dr. Hill specializes in dermatopathology and pediatric dermatology. She is dedicated to diagnosing rare skin conditions and providing safe, effective topical and systemic therapies for diverse skin types.',
        fees: 300,
        address: {
            line1: 'Karve Road, Nal Stop',
            line2: 'Kothrud, Pune, Maharashtra'
        }
    },
    {
        _id: 'doc28',
        name: 'Dr. Sophia Green',
        image: doc28,
        speciality: 'Gynecologist',
        degree: 'MBBS',
        experience: '6 Years',
        about: 'Dr. Green provides supportive women’s healthcare, including routine checkups, pregnancy guidance, and preventive screenings like Pap smears and HPV testing. She is deeply committed to empowering women through health education.',
        fees: 650,
        address: {
            line1: '2nd Avenue, Shanthi Colony',
            line2: 'Anna Nagar, Chennai, Tamil Nadu'
        }
    },
    {
        _id: 'doc29',
        name: 'Dr. Leo Barnes',
        image: doc29,
        speciality: 'General physician',
        degree: 'MBBS',
        experience: '6 Years',
        about: 'Dr. Barnes is a family medicine expert who provides holistic primary care. He excels in managing complex seasonal fevers, tropical infections, and coordinating care for patients with multiple chronic conditions.',
        fees: 400,
        address: {
            line1: 'Cyber Towers Lane',
            line2: 'Madhapur, Hyderabad, Telangana'
        }
    },
    {
        _id: 'doc30',
        name: 'Dr. Olivia Adams',
        image: doc30,
        speciality: 'Pediatricians',
        degree: 'MBBS',
        experience: '4 Years',
        about: 'Dr. Adams supports child health through newborn care, vaccination guidance, and nutrition advice. She is highly proactive in identifying and treating pediatric allergies and early childhood developmental delays.',
        fees: 450,
        address: {
            line1: 'Gariahat Road',
            line2: 'Ballygunge, Kolkata, West Bengal'
        }
    },
    {
        _id: 'doc31',
        name: 'Dr. Grace Turner',
        image: doc31,
        speciality: 'Gastroenterologist',
        degree: 'MBBS',
        experience: '7 Years',
        about: 'Dr. Turner specializes in digestive health, treating severe acidity, IBS, and liver diseases. She is highly skilled in performing diagnostic endoscopies and colonoscopies to ensure accurate and timely interventions.',
        fees: 700,
        address: {
            line1: 'Sector 12 Market',
            line2: 'Dwarka, New Delhi, Delhi'
        }
    },
    {
        _id: 'doc32',
        name: 'Dr. Lily Cooper',
        image: doc32,
        speciality: 'Cardiologist',
        degree: 'MBBS',
        experience: '5 Years',
        about: 'Dr. Cooper focuses on heart health, blood pressure care, and preventive cardiac guidance. She is an expert in echocardiography and stress testing, helping patients mitigate risks of coronary artery disease.',
        fees: 650,
        address: {
            line1: 'LB Road',
            line2: 'Adyar, Chennai, Tamil Nadu'
        }
    },
    {
        _id: 'doc33',
        name: 'Dr. Mia Phillips',
        image: doc33,
        speciality: 'ENT Specialist',
        degree: 'MBBS',
        experience: '3 Years',
        about: 'Dr. Phillips treats ear, nose, and throat concerns including chronic sinusitis and hearing loss. She is particularly skilled in managing pediatric ENT issues like tonsillitis and recurrent ear infections.',
        fees: 450,
        address: {
            line1: 'Major Arterial Road',
            line2: 'New Town, Kolkata, West Bengal'
        }
    },
    {
        _id: 'doc34',
        name: 'Dr. Harper Collins',
        image: doc34,
        speciality: 'Psychiatrist',
        degree: 'MBBS',
        experience: '5 Years',
        about: 'Dr. Collins supports mental wellness through compassionate psychiatric care. She specializes in cognitive behavioral therapy (CBT) and medication management for depression, severe anxiety disorders, and adult ADHD.',
        fees: 900,
        address: {
            line1: 'Central Market',
            line2: 'Lajpat Nagar, New Delhi, Delhi'
        }
    },
    {
        _id: 'doc35',
        name: 'Dr. Emma Stewart',
        image: doc35,
        speciality: 'Gynecologist',
        degree: 'MBBS',
        experience: '7 Years',
        about: 'Dr. Stewart supports women through routine gynecological care, high-risk pregnancy management, and fertility counseling. She is dedicated to providing a safe, judgment-free space for women to discuss intimate health concerns.',
        fees:650,
        address: {
            line1: '100 Feet Bypass Road',
            line2: 'Velachery, Chennai, Tamil Nadu'
        }
    },
    {
        _id: 'doc36',
        name: 'Dr. Nora Hughes',
        image: doc36,
        speciality: 'Dermatologist',
        degree: 'MBBS',
        experience: '5 Years',
        about: 'Dr. Hughes offers advanced treatments for severe acne, melasma, and atopic dermatitis. Her holistic approach addresses both the root cause of skin issues and the cosmetic concerns of her patients.',
        fees: 500,
        address: {
            line1: 'Sector 5, Bidhannagar',
            line2: 'Salt Lake City, Kolkata, West Bengal'
        }
    },
    {
        _id: 'doc37',
        name: 'Dr. Oscar Jenkins',
        image: doc37,
        speciality: 'Neurologist',
        degree: 'MBBS',
        experience: '7 Years',
        about: 'Dr. Jenkins focuses on clinical neurophysiology and the treatment of severe neuropathic pain. He provides cutting-edge care for patients recovering from traumatic brain injuries and spinal cord disorders.',
        fees: 600,
        address: {
            line1: '24th Main, 2nd Phase',
            line2: 'JP Nagar, Bengaluru, Karnataka'
        }
    },
    {
        _id: 'doc38',
        name: 'Dr. Ella Richardson',
        image: doc38,
        speciality: 'Neurologist',
        degree: 'MBBS',
        experience: '6 Years',
        about: 'Dr. Richardson manages complex neurological symptoms including chronic migraines, vertigo, and early-onset dementia. She focuses on improving patient mobility and cognitive function through comprehensive care plans.',
        fees: 700,
        address: {
            line1: 'Sector 9, DC Chowk',
            line2: 'Rohini, New Delhi, Delhi'
        }
    },
    {
        _id: 'doc39',
        name: 'Dr. Hannah Brooks',
        image: doc39,
        speciality: 'Eye Specialist',
        degree: 'MBBS',
        experience: '8 Years',
        about: 'Dr. Brooks is a highly experienced ophthalmologist specializing in retinal health and diabetic eye disease. She provides precise vision correction surgeries and comprehensive treatments for dry eye syndrome.',
        fees: 750,
        address: {
            line1: 'Luz Church Road',
            line2: 'Mylapore, Chennai, Tamil Nadu'
        }
    },
    {
        _id: 'doc40',
        name: 'Dr. Victoria Powell',
        image: doc40,
        speciality: 'Dentist',
        degree: 'MBBS',
        experience: '6 Years',
        about: 'Dr. Powell specializes in periodontics and dental implants. She is highly committed to treating gum disease, preserving natural teeth, and providing comprehensive pediatric dental care in a friendly environment.',
        fees: 550,
        address: {
            line1: 'Judges Court Road',
            line2: 'Alipore, Kolkata, West Bengal'
        }
    },
    {
        _id: 'doc41',
        name: 'Dr. Natalie Ward',
        image: doc41,
        speciality: 'Orthopedic Surgeon',
        degree: 'MBBS',
        experience: '8 Years',
        about: 'Dr. Ward provides specialized orthopedic care for spinal issues, osteoporosis, and sports-related ligament tears. She is dedicated to helping patients regain full mobility and live pain-free lives.',
        fees: 550,
        address: {
            line1: 'Inner Circle, B Block',
            line2: 'Connaught Place, New Delhi, Delhi'
        }
    },
    {
        _id: 'doc42',
        name: 'Dr. Claire Wood',
        image: doc42,
        speciality: 'Urologist',
        degree: 'MBBS',
        experience: '9 Years',
        about: 'Dr. Wood is a leading expert in female urology and neuro-urology. She provides compassionate care for urinary incontinence, pelvic organ prolapse, and advanced treatments for kidney stone disease.',
        fees: 800,
        address: {
            line1: 'Khader Nawaz Khan Road',
            line2: 'Nungambakkam, Chennai, Tamil Nadu'
        }
    },
    {
        _id: 'doc43',
        name: 'Dr. Stella Ross',
        image: doc43,
        speciality: 'Gynecologist',
        degree: 'MBBS',
        experience: '7 Years',
        about: 'Dr. Ross provides specialized care in reproductive endocrinology and infertility. She is passionate about helping couples navigate family planning and provides expert care for severe menstrual disorders.',
        fees: 600,
        address: {
            line1: 'Biswa Bangla Sarani',
            line2: 'Rajarhat, Kolkata, West Bengal'
        }
    },
    {
        _id: 'doc44',
        name: 'Dr. Isabel Coleman',
        image: doc44,
        speciality: 'Pediatricians',
        degree: 'MBBS',
        experience: '9 Years',
        about: 'Dr. Coleman is a highly trusted pediatrician specializing in behavioral pediatrics and childhood obesity. She partners closely with parents to ensure holistic physical and emotional development for growing children.',
        fees: 600,
        address: {
            line1: 'Part 2 Market',
            line2: 'South Extension, New Delhi, Delhi'
        }
    },
    {
        _id: 'doc45',
        name: 'Dr. Ruby Howard',
        image: doc45,
        speciality: 'Gastroenterologist',
        degree: 'MBBS',
        experience: '10 Years',
        about: 'Dr. Howard is a senior consultant specializing in hepatology and pancreatic disorders. She is highly skilled in advanced therapeutic endoscopy and managing severe gastrointestinal bleedings.',
        fees: 850,
        address: {
            line1: 'Race Course Road',
            line2: 'Guindy, Chennai, Tamil Nadu'
        }
    },
    {
        _id: 'doc46',
        name: 'Dr. Jacqueline Murphy',
        image: doc46,
        speciality: 'Gynecologist',
        degree: 'MBBS',
        experience: '2 Years',
        about: 'Dr. Murphy is a progressive gynecologist focusing on menstrual health, contraception counseling, and treating fibroids. She believes in shared decision-making to tailor reproductive healthcare to individual patient needs.',
        fees: 350,
        address: {
            line1: 'KPHB Colony Main Road',
            line2: 'Kukatpally, Hyderabad, Telangana'
        }
    },
    {
        _id: 'doc47',
        name: 'Dr. Julia Perry',
        image: doc47,
        speciality: 'Dermatologist',
        degree: 'MBBS',
        experience: '10 Years',
        about: 'With a decade of clinical experience, Dr. Perry is an authority on complex dermatological conditions. She expertly manages autoimmune skin diseases, chronic vitiligo, and offers advanced aesthetic skin mapping.',
        fees: 750,
        address: {
            line1: 'RM Bhattad Road',
            line2: 'Borivali West, Mumbai, Maharashtra'
        }
    },
    {
        _id: 'doc48',
        name: 'Dr. Naomi Mitchell',
        image: doc48,
        speciality: 'Eye Specialist',
        degree: 'MBBS',
        experience: '7 Years',
        about: 'Dr. Mitchell treats a wide array of ophthalmic conditions, with a special focus on pediatric ophthalmology and strabismus (squint) correction. She emphasizes early vision screening for young children.',
        fees: 500,
        address: {
            line1: 'Botanical Garden Road',
            line2: 'Kondapur, Hyderabad, Telangana'
        }
    }
]
