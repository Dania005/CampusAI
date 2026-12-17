import os
from typing import Tuple, List, Dict
from sqlalchemy.orm import Session
from app.models.user import User, UserRole
from app.models.document import Document
from app.services.auth_service import AuthService
from app.services.document_service import DocumentService
from app.config import settings
from app.database.database import SessionLocal, Base, engine

SAMPLE_DOCS_DATA = [
    {
        "title": "Admission Guidelines 2026",
        "filename": "Admission_Guidelines_2026.txt",
        "category": "Admissions",
        "content": """--- PAGE 1 ---
CAMPUS UNIVERSITY - OFFICIAL ADMISSION GUIDELINES 2026-2027

1. GENERAL ELIGIBILITY CRITERIA FOR UNDERGRADUATE (B.TECH) PROGRAMS:
Candidates applying for B.Tech in Computer Science & Engineering (CSE), Artificial Intelligence (AI & DS), Electronics & Communication (ECE), and Mechanical Engineering must have completed 10+2 / Higher Secondary Examination from a recognized board (CBSE, ICSE, or State Board).
Minimum Aggregate Requirement: Candidates must obtain a minimum of 60% aggregate marks in Physics, Chemistry, and Mathematics (PCM). A relaxation of 5% is granted to SC/ST/OBC category applicants.

2. ENTRANCE EXAM SCORES ACCEPTED:
Admission is based on merit in JEE Main (Percentile >= 80) or the CampusAI Common Entrance Test (CET) with a minimum qualifying score of 55%.

--- PAGE 2 ---
3. APPLICATION SCHEDULE & DEADLINES:
- Application Portal Opens: March 1, 2026
- Phase 1 Application Deadline: May 15, 2026
- Entrance Exam (CET Phase 1): May 25, 2026
- Merit List & Seat Allocation: June 5, 2026
- Phase 2 Applications (Subject to seat availability): June 10 - June 30, 2026
- Classes Commence: August 10, 2026

4. FEE STRUCTURE FOR ADMISSIONS:
- One-time Registration & Admission Fee: Rs 25,000 (Non-refundable)
- Caution Deposit (Refundable): Rs 10,000
- Annual Tuition Fee (B.Tech CSE / AI): Rs 1,80,000 per academic year (payable in 2 semester installments).
- Annual Tuition Fee (ECE / Mechanical): Rs 1,50,000 per academic year.

5. MANDATORY DOCUMENTS REQUIRED FOR VERIFICATION:
1. 10th Standard Marksheet and Passing Certificate
2. 12th Standard Marksheet and Passing Certificate
3. Transfer Certificate (TC) and Migration Certificate
4. Category Certificate (if applicable)
5. 6 Passport-size recent color photographs
6. Government-issued Photo ID (Aadhaar Card / Passport)."""
    },
    {
        "title": "Academic Calendar 2026-2027",
        "filename": "Academic_Calendar_2026.txt",
        "category": "Academics",
        "content": """--- PAGE 1 ---
CAMPUS UNIVERSITY - ACADEMIC CALENDAR (ACADEMIC YEAR 2026-2027)

FALL SEMESTER (ODD SEMESTER):
- Reporting and Orientation for Freshers: August 5 - August 8, 2026
- Commencement of Classes: August 10, 2026
- Last Date for Course Add/Drop: August 22, 2026
- Mid-Semester Continuous Assessment Tests (CAT-1): October 12 - October 17, 2026
- Annual Cultural & Technical Fest ('Innovate 2026'): November 6 - November 8, 2026
- Last Instructional Day: November 27, 2026
- Practical Laboratory Examinations: November 30 - December 4, 2026
- End-Semester Final Theory Examinations: December 7 - December 22, 2026
- Winter Vacation for Students: December 23, 2026 - January 4, 2027

--- PAGE 2 ---
SPRING SEMESTER (EVEN SEMESTER):
- Commencement of Spring Semester Classes: January 5, 2027
- Mid-Semester Assessment Tests (CAT-2): March 8 - March 13, 2027
- Spring Recess / Holi Break: March 22 - March 28, 2027
- Annual Sports Meet ('Olympus 2027'): April 9 - April 11, 2027
- Last Instructional Day: April 30, 2027
- End-Semester Final Examinations: May 10 - May 25, 2027
- Summer Internships & Vacation: May 26 - July 31, 2027
- Supplementary & Backlog Examinations: July 12 - July 20, 2027."""
    },
    {
        "title": "Hostel Guidelines & Accommodation Rules",
        "filename": "Hostel_Rules_and_Fee_Structure.txt",
        "category": "Hostel",
        "content": """--- PAGE 1 ---
CAMPUS RESIDENCES - HOSTEL POLICIES & ACCOMMODATION GUIDE

1. ACCOMMODATION TYPES & TARIFF (PER ANNUM):
- Air-Conditioned Double Occupancy (Attached Bathroom): Rs 95,000 per student/year
- Non-AC Double Occupancy (Attached Bathroom): Rs 75,000 per student/year
- Non-AC Triple Occupancy: Rs 60,000 per student/year
- Mandatory Mess Charges: Rs 38,000 per annum (includes 4 meals daily: Breakfast, Lunch, Evening Snacks, and Dinner).

2. AMENITIES PROVIDED:
Each resident receives a bed, study table, chair, steel wardrobe, and high-speed Wi-Fi (1 Gbps fiber backbone). 24/7 power backup and hot water supply are available.
Laundry Service: 30 complimentary wash tokens per semester per student.

--- PAGE 2 ---
3. CURFEW AND IN-OUT TIMINGS:
- Main Hostel Gates Close strictly at 9:30 PM on Monday through Friday.
- On Weekends (Saturdays and Sundays), gates close at 10:30 PM.
- Late entry without prior warden approval results in disciplinary points.

4. NIGHT-OUT AND LEAVE POLICY:
Students intending to stay overnight outside campus must submit an online leave request via the Campus Portal at least 24 hours in advance. Parent verification via registered SMS/email OTP is mandatory for leave approval.

5. CODE OF CONDUCT:
Possession or consumption of alcohol, tobacco, narcotics, or unauthorized electrical appliances (heaters/induction stoves) is strictly prohibited and subject to immediate expulsion from hostel premises."""
    },
    {
        "title": "Examination and Grading Regulations",
        "filename": "Examination_and_Grading_Policy.txt",
        "category": "Exams",
        "content": """--- PAGE 1 ---
CAMPUS UNIVERSITY - EXAMINATION, EVALUATION AND ATTENDANCE CODE

1. MANDATORY ATTENDANCE REQUIREMENT:
A student must secure a minimum of 75% attendance in each registered theory and practical course to be eligible to sit for the End-Semester Examination.
Medical Condonation: Students with medical emergencies certified by the University Health Officer may be condoned up to a 10% attendance shortage (minimum 65% absolute attendance required).

2. EVALUATION SCHEME:
Every course evaluation consists of two parts:
- Continuous Assessment Tests (CAT & Quizzes/Assignments): 40% Weightage
- End-Semester Final Examination (Theory): 60% Weightage

--- PAGE 2 ---
3. 10-POINT GRADING SCALE:
- O (Outstanding): 90 - 100 Marks (Grade Point: 10.0)
- A+ (Excellent): 80 - 89 Marks (Grade Point: 9.0)
- A (Very Good): 70 - 79 Marks (Grade Point: 8.0)
- B+ (Good): 60 - 69 Marks (Grade Point: 7.0)
- B (Above Average): 50 - 59 Marks (Grade Point: 6.0)
- C (Pass): 40 - 49 Marks (Grade Point: 5.0)
- F (Fail / Incomplete): Less than 40 Marks (Grade Point: 0.0)

4. SUPPLEMENTARY EXAMINATIONS:
Students securing an 'F' grade are eligible to appear for the Supplementary Exam held in July of every academic year."""
    },
    {
        "title": "Scholarship and Financial Assistance Schemes",
        "filename": "Scholarships_and_Financial_Aid.txt",
        "category": "Scholarships",
        "content": """--- PAGE 1 ---
CAMPUS UNIVERSITY - SCHOLARSHIPS AND MERIT AID 2026

1. MERIT SCHOLARSHIPS:
- Chancellor’s Super Merit: 100% Tuition Fee Waiver for top 10 rankers in University Entrance Test.
- High Achiever Scholarship: 50% Tuition Fee Waiver for students scoring >= 95% aggregate in 12th Board examinations.
- Dean's List: 25% Tuition Fee Waiver for maintaining CGPA >= 9.2 in consecutive semesters.

2. FINANCIAL NEED AID:
Students whose combined annual family income is below Rs 3,50,000 are eligible to apply for the 'Campus Care Grant' providing up to 40% tuition fee reduction upon submitting verified income certificates.

3. SPORTS & EXTRACURRICULAR EXCELLENCE:
National and State-level tournament medalists receive up to 75% fee concession and specialized coaching allowances."""
    }
]

def seed_initial_users(db: Session) -> Tuple[User, User]:
    """Seed initial Admin and Student accounts if they don't exist."""
    admin_user = db.query(User).filter(User.email == settings.ADMIN_EMAIL.lower()).first()
    if not admin_user:
        admin_user = User(
            name="College Administrator",
            email=settings.ADMIN_EMAIL.lower(),
            password_hash=AuthService.get_password_hash(settings.ADMIN_PASSWORD),
            role=UserRole.ADMIN
        )
        db.add(admin_user)
        db.commit()
        db.refresh(admin_user)
        print(f"[OK] Seeded Admin account: {settings.ADMIN_EMAIL}")

    student_user = db.query(User).filter(User.email == settings.STUDENT_EMAIL.lower()).first()
    if not student_user:
        student_user = User(
            name="Alex Student",
            email=settings.STUDENT_EMAIL.lower(),
            password_hash=AuthService.get_password_hash(settings.STUDENT_PASSWORD),
            role=UserRole.STUDENT
        )
        db.add(student_user)
        db.commit()
        db.refresh(student_user)
        print(f"[OK] Seeded Student account: {settings.STUDENT_EMAIL}")

    return admin_user, student_user

def seed_college_documents(db: Session, admin_user: User) -> List[Dict]:
    """Seed official college guideline documents into DB and Vector store if empty."""
    existing_count = db.query(Document).count()
    if existing_count > 0:
        return []

    seeded = []
    print("Indexing official sample college documents into RAG vector database...")
    for doc_data in SAMPLE_DOCS_DATA:
        doc = DocumentService.process_raw_text(
            db=db,
            title=doc_data["title"],
            content=doc_data["content"],
            category=doc_data["category"],
            filename=doc_data["filename"],
            uploader=admin_user
        )
        seeded.append({
            "id": doc.id,
            "title": doc.title,
            "category": doc.category,
            "chunks": doc.chunk_count
        })
        print(f"  [OK] Indexed '{doc.title}' ({doc.chunk_count} chunks)")

    return seeded
def main():
    print("Initializing CampusAI database...")

    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        admin_user, student_user = seed_initial_users(db)

        print("\nDemo accounts initialized successfully!")
        print("Admin email:", admin_user.email)
        print("Student email:", student_user.email)

    except Exception as e:
        db.rollback()
        print("Seeding failed:", e)
        raise

    finally:
        db.close()


if __name__ == "__main__":
    main()
